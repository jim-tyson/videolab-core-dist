# MKV passthrough fix plan

## Symptom

Exporting an MKV source through the `runExport` pipeline with no
overrides produces an MP4 whose audio plays but whose video track does
not decode. The library defensively chooses MP4 as the output container
because an MKV can hold any video codec, then takes the H.264 passthrough
path. The resulting MP4 has tiny per-frame payloads, zero per-frame
durations, and decode-order timestamps written as if they were
presentation-order.

Representative log excerpt:

```
Output format: mp4, codec: V_MPEG4/ISO/AVC,
  reason: single MKV segment (MKV may contain H.264 -> MP4 for safety)
Single segment: Container conversion (WebM->mp4), keeping target codec V_MPEG4/ISO/AVC
Passthrough mode: Extracting raw frames (no transcoding)
Passthrough: Using source codec (V_MPEG4/ISO/AVC)
...
Frame 0:    ts=0.00ms,    duration=0.00ms, size=906 bytes
Frame 1:    ts=167.00ms,  duration=0.00ms, size=40 bytes
Frame 2:    ts=86.00ms,   duration=0.00ms, size=37 bytes
Frame 4388: ts=182977.00ms, duration=152.00ms, size=37 bytes
```

Three independent defects are visible in that excerpt.

## Defect 1: undersized frame payloads from MKV demuxer

Real 1080p H.264 P-frames are hundreds to thousands of bytes. 37-46 byte
payloads strongly suggest the MKV demuxer is returning only the first
NAL unit of each access unit, or only the NAL header, when handing
frames to the passthrough path. The first frame at 906 bytes is likely
the IDR with SPS/PPS prepended, which masks the issue for that one
frame.

Investigation steps:

1. Read `src/muxers/webMDemuxer.ts` (used for MKV as well) frame
   extraction path for SimpleBlock and BlockGroup payloads. Confirm the
   full block payload is forwarded, not just the first NAL.
2. Compare to the path used during decode (the H.265/H.264 transcode
   path works on the same source, so the demuxer is at least producing
   decodable data in that mode). Identify whether the passthrough call
   goes through a different code path that strips multi-NAL access units.
3. Check whether MKV stores H.264 in Annex-B or AVCC form for this
   source; the MP4 muxer expects AVCC length-prefixed NALs. If the data
   is Annex-B (0x00 00 00 01 start codes) it must be converted.

Acceptance: passthrough frames coming out of the MKV demuxer have
payload sizes within the same order of magnitude as the same content
extracted via the decode path.

## Defect 2: missing per-frame durations

Every frame except the last has `duration=0.00ms` in the log. The MP4
muxer needs `stts` deltas to build a playable track. The MKV demuxer's
`SimpleBlock` has no explicit duration; durations have to be derived
from PTS differences of adjacent frames or from the track's
`DefaultDuration` element.

Investigation steps:

1. Inspect the MKV demuxer's frame output and confirm whether
   `frame.duration` is being populated for non-last frames.
2. If not, fill it from `nextFrame.timestamp - frame.timestamp` (or from
   `DefaultDuration` if the track exposes one), with a fallback to a
   nominal value computed from the track's frame rate.
3. Verify that `extractRawFramesForPassthrough` in
   `src/export/videoExporter.ts` does not zero or clobber the duration
   after the demuxer sets it.

Acceptance: every non-last frame fed to the muxer has a positive
duration that approximately matches `1000 / frameRate` ms.

## Defect 3: decode-order timestamps without composition offsets

Frame timestamps come out of order in the dump (0, 167, 86, ...). H.264
High Profile with B-frames stores frames in decode order; PTS can be
earlier than DTS for trailing B-frames. The MP4 muxer needs both:

- `stts` deltas built from DTS (decode order)
- `ctts` composition offsets so the renderer reorders to PTS

`extractRawFramesForPassthrough` normalizes `frame.timestamp` but does
not produce a separate composition offset, so the muxer effectively
writes decode-order timestamps as presentation-order. Most decoders
either show garbage or refuse to render the track.

Investigation steps:

1. Extend the frame shape used in the passthrough path to carry
   `{ dts, pts, compositionOffset }` instead of a single timestamp.
2. Update `MP4Muxer` to write `stts` from DTS deltas and `ctts` from
   `compositionOffset` when any frame has a non-zero offset.
3. Confirm the MKV demuxer is providing PTS and DTS (or at least the
   information needed to derive one from the other, such as
   `ReferenceBlock` for BlockGroup frames). If MKV only carries one
   timestamp, the library may need to remux through the decode path for
   B-frame H.264 sources regardless of user intent.

Acceptance: passthrough output of a B-frame H.264 MKV decodes
identically to the source in PTS order; no out-of-order PTS in the muxer
log.

## Sample-app changes already in place

- The Converter scenario no longer offers WebM output for MKV sources.
  WebM remains available for `.webm` sources where passthrough is safe.
  This is in `sample/src/scenarios/converter.ts` (`isWebMSource`).
- The video picker now displays the source codec alongside resolution
  and duration so the user can see at a glance whether they are about
  to hit the MKV+H.264 path.

## Workaround until the library fix lands

For MKV sources today, the Converter scenario routes through transcoding
whenever the user changes resolution, bitrate, or frame rate, which
avoids the passthrough bug entirely. Auto / no-overrides on an MKV will
continue to produce broken video until defects 1-3 are fixed.

## Out of scope

- MKV containers with codecs other than H.264 / H.265 / VP8 / VP9.
- MP4 -> MP4 passthrough (works today, separate code path).
- WebM passthrough from native `.webm` sources (works today).
