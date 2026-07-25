/**
 * Host-supplied asset resolver.
 *
 * The library does not bundle any binary assets (frame overlays, watermarks,
 * fonts, etc.). When a feature requires one, the library asks the host via
 * this interface. Hosts decide how to source the bytes (bundled URL, CDN,
 * IndexedDB, etc.) — the library treats every result opaquely.
 *
 * All methods are optional. A feature that needs a missing resolver will
 * gracefully degrade (e.g. skip frame overlays).
 */
interface AssetResolver {
    /**
     * Resolve a frame overlay image by id.
     *
     * @param frameId the id stored on a `FrameChildItem` in the composition
     * @returns a URL string (will be fetched), a Blob, or null if unavailable
     */
    resolveFrameImage?: (frameId: string) => Promise<string | Blob | null>;
    /**
     * Resolve the watermark image bytes (used when `ExportOptions.watermarkEnabled`).
     *
     * @returns a URL string (will be fetched), a Blob, or null to skip watermarking
     */
    resolveWatermarkImage?: () => Promise<string | Blob | null>;
}

/**
 * Host-supplied font resolver.
 *
 * The library asks the host to translate a user-facing font name into a CSS
 * font family string suitable for `ctx.font`. Hosts can verify font
 * availability (e.g. via the Local Font Access API) and substitute a fallback.
 *
 * If no resolver is configured, the library uses the requested name verbatim.
 */
type FontResolver = (requestedFontName: string) => string;

/**
 * Severity level of a message emitted by the library.
 */
type LibraryMessageType = 'log' | 'warn' | 'error' | 'debug';
/**
 * A single message emitted by the library during processing.
 */
interface LibraryMessage {
    text: string;
    type: LibraryMessageType;
    /** epoch milliseconds */
    timestamp: number;
}
/**
 * Progress update emitted during a long-running operation
 * (decode batch, encode, export, etc.).
 */
interface LibraryProgressInfo {
    percentage: number;
    frameProcessed: number;
    totalFrames: number;
    elapsedTimeMs: number;
    estimatedTimeRemainingMs: number;
}
/**
 * Host-supplied logging surface.
 *
 * The library calls these methods to surface diagnostic information. All
 * methods are optional; the library never depends on a logger being present.
 *
 * Host implementations are free to forward to console, Application Insights,
 * a UI panel, or anywhere else — the library has no knowledge of where the
 * data goes.
 */
interface LibraryLogger {
    message?: (message: LibraryMessage) => void;
    progress?: (progress: LibraryProgressInfo) => void;
}

/**
 * License token validation.
 *
 * Token format: `<payloadB64url>.<signatureB64url>`
 *   - `payloadB64url` — base64url(JSON.stringify(payload))
 *   - `signatureB64url` — base64url(ECDSA-P256-SHA256(payloadB64url bytes))
 *
 * Payload shape:
 *   {
 *     v: 1,
 *     id: string,             // unique license id (uuid)
 *     licensee: string,       // human-readable owner
 *     issued: number,         // epoch ms
 *     expires?: number,       // epoch ms, optional
 *     audience?: string[]     // allowed location.hostname values, optional.
 *                             // exact match, or a leading "*." wildcard that
 *                             // matches the apex and every subdomain of it.
 *                             // absent = no origin restriction.
 *   }
 *
 * Verification uses the public key embedded at build time via
 * `LICENSE_PUBLIC_KEY_SPKI_BASE64`. When that constant is empty, the library
 * has no way to verify tokens and treats every host as unlicensed.
 */
interface LicenseInfo {
    /** unique license identifier */
    id: string;
    /** human-readable licensee name */
    licensee: string;
    /** epoch ms the license was issued */
    issued: number;
    /** epoch ms the license expires (omitted means perpetual) */
    expires?: number;
    /**
     * Allowed `location.hostname` values, or undefined for no restriction.
     * Entries may be exact (`app.acme.com`) or use a leading `*.` wildcard
     * (`*.acme.dev`) that matches the apex `acme.dev` and every subdomain
     * of it.
     */
    audience?: string[];
}
interface LicenseStatus {
    /** true when a valid, non-expired token has been verified */
    licensed: boolean;
    /** populated when `licensed === true` */
    info?: LicenseInfo;
    /** populated when `licensed === false` and a token was supplied */
    reason?: string;
}
/**
 * Verify a license token and return its payload on success.
 * Returns `null` when the token is malformed, the signature is invalid, the
 * license has expired, or no public key is embedded in the build.
 */
declare function validateLicense(token: string): Promise<LicenseStatus>;

/**
 * Configuration the host application provides to the library at startup.
 *
 * All fields are optional. The library degrades gracefully when callbacks
 * are not supplied (e.g. logging becomes a no-op; frame overlays are skipped
 * if no asset resolver is configured).
 */
interface LibraryConfig {
    logger?: LibraryLogger;
    assetResolver?: AssetResolver;
    fontResolver?: FontResolver;
    /**
     * Optional license token. When valid, unlocks the library's licensed mode:
     *   - no text watermark on transcoded exports
     * Passthrough exports are unrestricted in both licensed and unlicensed modes.
     * When omitted or invalid, the library operates in unlicensed mode.
     */
    licenseKey?: string;
}
/**
 * Register host-supplied callbacks with the library.
 *
 * Call once during host startup, before invoking any library service.
 * May be called again to replace the configuration.
 *
 * License validation is asynchronous. The initial call returns synchronously;
 * use `getLicenseStatus()` to read the current verified status, or `await
 * awaitLicenseReady()` to wait for verification to complete (the export
 * pipeline does this internally).
 */
declare function configure(config: LibraryConfig): void;
/**
 * Return the current asset resolver. Always returns an object — individual
 * resolver methods may be undefined.
 */
declare function getAssetResolver(): AssetResolver;
/**
 * Return the current font resolver. Always returns a function — defaults to
 * an identity transform when the host has not supplied one.
 */
declare function getFontResolver(): FontResolver;
/**
 * Return the current host logger (or undefined if none configured).
 */
declare function getLogger(): LibraryLogger | undefined;
/**
 * Return the current license status. Initially reports unlicensed; updates
 * once async verification finishes.
 */
declare function getLicenseStatus(): LicenseStatus;
/**
 * Resolve once license verification (kicked off by the most recent
 * `configure()` call) has completed.
 */
declare function awaitLicenseReady(): Promise<LicenseStatus>;

/**
 * Video codec identification
 */
type VideoCodecType = 'h264High' | 'h264Main' | 'h265' | 'vp8' | 'vp9' | 'unknown';
/**
 * Codec/decoder capabilities - what formats can be decoded and how
 */
interface CodecCapabilities {
    videoCodec: string;
    webCodecsCodec: string;
    webCodecsCodecVariants?: string[];
    requiresKeyframeAfterConfigure?: boolean;
    supportsH264WithoutCodecPrivate?: boolean;
}
/**
 * Features supported by a demuxer
 */
interface DemuxerFeatures {
    supportsNativeH264Encoding: boolean;
    supportsVP8Encoding: boolean;
    supportsVP9Encoding: boolean;
    supportsTranscoding: boolean;
    outputContainers: ('webm' | 'mp4' | 'matroska')[];
}
/**
 * Generic interface for video demuxing from any video file format
 * Implementations should support specific formats like WebM, MP4, etc.
 */
interface IVideoDemuxer {
    /**
     * Parse video file metadata
     */
    getDetails(): Promise<VideoDetails>;
    /**
     * Get total count of video frames in the file
     */
    getTotalVideoFrameCount(onProgress?: (progress: number) => void): Promise<number>;
    /**
     * Get all video frames from the video file
     */
    getVideoFrames(options?: FrameExtractionOptions): Promise<VideoFrame$1[]>;
    /**
     * Get audio frames from the video file
     */
    getAudioFrames(options?: FrameExtractionOptions): Promise<VideoFrame$1[]>;
    /**
     * Get codec/decoder capabilities for processing video frames
     * Returns information about how to decode the video codec
     */
    getCodecCapabilities(): Promise<CodecCapabilities>;
    /**
     * Get the codec features supported by this demuxer
     */
    getCodecFeatures(): Promise<DemuxerFeatures>;
    /**
     * Get type of codec of file read
     */
    get codecType(): VideoCodecType;
    /**
     * Get the original video file
     * Useful for fallback audio decoding with Web Audio API
     */
    getFile(): File;
}
/**
 * Generic metadata describing a video file
 */
interface VideoDetails {
    fileName: string;
    fileSize: number;
    duration: number;
    timecodeScale?: number;
    videoCodec?: string;
    videoCodecPrivate?: Uint8Array;
    videoCodecPrivate64?: string;
    videoWidth?: number;
    videoHeight?: number;
    videoFrameRate?: number;
    videoDisplayWidth?: number;
    videoDisplayHeight?: number;
    videoRotation?: number;
    videoBitrate?: number;
    audioCodec?: string;
    audioCodecPrivate?: Uint8Array;
    audioCodecPrivate64?: string;
    audioCodecState?: Uint8Array;
    audioCodecState64?: string;
    audioChannels?: number;
    audioSampleRate?: number;
    audioBitrate?: number;
    tracks: TrackInfo[];
}
/**
 * Information about a media track in the video file
 */
interface TrackInfo {
    number: number;
    type: string;
    codec: string;
    codecPrivate?: Uint8Array;
    codecPrivate64?: string;
    codecState?: Uint8Array;
    codecState64?: string;
    name?: string;
    timescale?: number;
    videoWidth?: number;
    videoHeight?: number;
    videoDisplayWidth?: number;
    videoDisplayHeight?: number;
    videoRotation?: number;
    videoFrameRate?: number;
    videoBitrate?: number;
    audioChannels?: number;
    audioSampleRate?: number;
    audioBitrate?: number;
}
/**
 * Raw video frame data
 */
interface VideoFrame$1 {
    trackNumber: number;
    timestamp: number;
    isKeyFrame: boolean;
    isDisplayable?: boolean;
    data: Uint8Array;
    duration: number;
    compositionOffset?: number;
    requestedRange?: RequestedFrameRange;
    originalFrameIndex?: number;
}
/**
 * Frame range request specification
 */
interface RequestedFrameRange {
    start: number;
    end: number;
}
/**
 * Decoded video frame with rendered bitmap
 */
interface DecodedVideoFrame {
    bitmap: ImageBitmap;
    timestamp: number;
    trackNumber: number;
    isKeyFrame?: boolean;
    originalFrameIndex?: number;
}
/**
 * Options for frame extraction
 */
interface FrameExtractionOptions {
    maxFrames?: number;
    startTimestamp?: number;
    endTimestamp?: number;
    onProgress?: (progress: number) => void;
    onlyKeyframes?: boolean;
    skipNonDisplayableFrames?: boolean;
}

/**
 * WebM file demuxer - extracts metadata and video frames from WebM files
 */
declare class WebMDemuxer implements IVideoDemuxer {
    private file;
    private view;
    private loadPromise;
    private clusters;
    private details;
    private vorbisCodecPrivateNeedsReconstruction;
    private vorbisCodecPrivateCache;
    private cachedAllVideoFrames;
    private cachedVideoFrameIndices;
    constructor(file: File);
    /**
     * Parse WebM file metadata (duration, codec, dimensions, etc.)
     */
    getDetails(): Promise<VideoDetails>;
    /**
     * Get total number of video frames in the file
     * This scans the entire file and caches all frame positions for fast seeking
     */
    getTotalVideoFrameCount(onProgress?: (progress: number) => void): Promise<number>;
    /**
     * Internal method to extract and cache all video frames from the file
     */
    private extractAllVideoFrames;
    /**
     * Extract video frames
     * @param options Frame extraction options
     * @param options.startTimestamp Timestamp in milliseconds to start from
     * @param options.maxFrames Maximum number of frames to extract (default: 100)
     * @param options.onProgress Progress callback (0-100)
     */
    getVideoFrames(options?: FrameExtractionOptions): Promise<VideoFrame$1[]>;
    /**
     * Extract audio frames from the WebM file
     */
    getAudioFrames(options?: FrameExtractionOptions): Promise<VideoFrame$1[]>;
    private loadFile;
    private loadMetadataAndIndexClusters;
    private scanForwardForNextCluster;
    private parseCluster;
    private parseSimpleBlock;
    private parseBlockGroup;
    private parseVarInt;
    private parseElementSize;
    private parseInfo;
    private parseTracks;
    private parseTrackEntry;
    private parseVideoSettings;
    private parseAudioSettings;
    private readUint;
    private readFloat;
    private readInt;
    private readString;
    /**
     * Get codec/decoder capabilities
     */
    getCodecCapabilities(): Promise<{
        videoCodec: string;
        webCodecsCodec: string;
        requiresKeyframeAfterConfigure: boolean;
        webCodecsCodecVariants?: undefined;
        supportsH264WithoutCodecPrivate?: undefined;
    } | {
        videoCodec: string;
        webCodecsCodec: string;
        webCodecsCodecVariants: string[];
        requiresKeyframeAfterConfigure: boolean;
        supportsH264WithoutCodecPrivate?: undefined;
    } | {
        videoCodec: string;
        webCodecsCodec: string;
        requiresKeyframeAfterConfigure: boolean;
        supportsH264WithoutCodecPrivate: boolean;
        webCodecsCodecVariants?: undefined;
    }>;
    /**
     * Get codec features supported by WebM demuxer
     */
    getCodecFeatures(): Promise<{
        supportsNativeH264Encoding: boolean;
        supportsVP8Encoding: boolean;
        supportsVP9Encoding: boolean;
        supportsTranscoding: boolean;
        outputContainers: ("webm" | "mp4" | "matroska")[];
    }>;
    /**
     * Read details to get the codec type
     */
    get codecType(): VideoCodecType;
    getFile(): File;
}

/**
 * MP4 file demuxer - extracts metadata and video frames from MP4 files
 */
declare class MP4Demuxer implements IVideoDemuxer {
    private file;
    private view;
    private loadPromise;
    private details;
    private cachedAllVideoFrames;
    private nalLengthSize;
    private avcCInfo;
    private audioSampleTable;
    private audioSampleTablePromise;
    constructor(file: File);
    /**
     * Parse MP4 file metadata (duration, codec, dimensions, etc.)
     */
    getDetails(): Promise<VideoDetails>;
    /**
     * Get total count of video frames in the file (fast - just reads count from stts/stsz)
     */
    getTotalVideoFrameCount(onProgress?: (progress: number) => void): Promise<number>;
    /**
     * Get video frames from the video file
     * Supports optional frame range extraction for efficient loading
     */
    getVideoFrames(options?: FrameExtractionOptions): Promise<VideoFrame$1[]>;
    /**
     * Get audio frames from the video file. Supports optional time-windowed
     * extraction via `startTimestamp` and `endTimestamp` (both in milliseconds).
     *
     * The full sample-table parse (stsz, stsc, stco/co64, stts) happens once per
     * file and is cached. Subsequent calls binary-search the cached cumulative
     * timestamps and read all requested frames in a single contiguous file slice,
     * so streaming consumers (e.g. realtime audio playback) get amortized O(1)
     * lookup plus a single I/O per window.
     */
    getAudioFrames(options?: FrameExtractionOptions): Promise<VideoFrame$1[]>;
    private buildAudioSampleTable;
    private parseAudioSampleTable;
    private loadFile;
    private loadMetadataRegions;
    /**
     * Find a box by its type starting from offset
     */
    private findBox;
    private isString;
    private parseEditListMediaTime;
    /**
     * Parse a trak (track) box
     */
    private parseTrakBox;
    /**
     * Get codec/decoder capabilities
     */
    getCodecCapabilities(): Promise<{
        videoCodec: string;
        webCodecsCodec: string;
        requiresKeyframeAfterConfigure: boolean;
        webCodecsCodecVariants?: undefined;
        supportsH264WithoutCodecPrivate?: undefined;
    } | {
        videoCodec: string;
        webCodecsCodec: string;
        webCodecsCodecVariants: string[];
        requiresKeyframeAfterConfigure: boolean;
        supportsH264WithoutCodecPrivate?: undefined;
    } | {
        videoCodec: string;
        webCodecsCodec: string;
        requiresKeyframeAfterConfigure: boolean;
        supportsH264WithoutCodecPrivate: boolean;
        webCodecsCodecVariants?: undefined;
    }>;
    /**
     * Get codec features supported by MP4 demuxer
     */
    getCodecFeatures(): Promise<{
        supportsNativeH264Encoding: boolean;
        supportsVP8Encoding: boolean;
        supportsVP9Encoding: boolean;
        supportsTranscoding: boolean;
        outputContainers: ("webm" | "mp4" | "matroska")[];
    }>;
    /**
     * Parse avcC box to extract H.264 decoder configuration
     * Returns null if invalid
     *
     * avcC structure (ISO 14496-15 §5.2.4.1):
     * - configurationVersion (1 byte)
     * - AVCProfileIndication (1 byte)
     * - profile_compatibility (1 byte)
     * - AVCLevelIndication (1 byte)
     * - lengthSizeMinusOne (1 byte, bits 0-1)
     * - numOfSequenceParameterSets (1 byte, bits 0-4)
     * - for each SPS:
     *   - sequenceParameterSetLength (2 bytes)
     *   - sequenceParameterSetNALUnit (variable)
     * - numOfPictureParameterSets (1 byte)
     * - for each PPS:
     *   - pictureParameterSetLength (2 bytes)
     *   - pictureParameterSetNALUnit (variable)
     */
    private parseAvcCBox;
    /**
     * Get NAL unit type from first byte of NAL unit
     * H.264 spec Table 7-1: NAL unit type codes
     */
    private getNALUnitType;
    /**
     * Get stored avcC information (for external use)
     */
    getAvcCInfo(): {
        configurationVersion: number;
        profile: number;
        profileCompatibility: number;
        level: number;
        nalLengthSize: number;
        spsCount: number;
        ppsCount: number;
        valid: boolean;
    } | null;
    /**
     * Get video codec type
     */
    get codecType(): VideoCodecType;
    getFile(): File;
    private detectFragmented;
    private parseMoofFragments;
    private buildAacAudioSpecificConfig;
}

/**
 * MKV (Matroska) file demuxer - extends WebMDemuxer since WebM is a subset of Matroska
 * Handles Matroska files which can contain various codecs: H.264, H.265, AV1, VP8, VP9
 *
 * NOTE: MKV and WebM use the same Matroska container format
 * WebMDemuxer already handles the container parsing and codec detection
 * Codec string mapping (Matroska IDs → WebCodecs) is handled by codecUtils.ts
 */
declare class MKVDemuxer extends WebMDemuxer {
}

/**
 * MOV (QuickTime) file demuxer - extends MP4Demuxer since both use ISO Base Media File Format
 * Handles QuickTime-specific atoms while reusing MP4 parsing logic
 *
 * MOV and MP4 use the same ISO Base Media File Format, so all functionality
 * is inherited from MP4Demuxer without any overrides needed.
 */
declare class MOVDemuxer extends MP4Demuxer {
}

/**
 * creates the appropriate demuxer instance for a video file based on its MIME type and file extension
 * supports: MP4, MOV, WebM, MKV formats
 */
declare function getDemuxerForFile(file: File): IVideoDemuxer;

/**
 * effect type identifier
 */
type EffectType = 'text' | 'emoji' | 'sticker' | 'title' | 'blur';
/**
 * shape of a blur overlay
 */
type BlurShape = 'rectangle' | 'ellipse';
/**
 * shape applied as a clip-path morph to an image overlay.
 * used for circle, diamond, star, and other geometric shapes.
 */
type MorphShape = 'circle' | 'diamond' | 'triangle' | 'star' | 'hexagon' | 'pentagon' | 'cross' | 'arrow';
/**
 * border styling for image and video overlays.
 * all measurements are in output video pixels (the resolution the overlay is
 * composited at during preview and export). every field is optional so callers
 * can set just the parts they care about.
 */
interface OverlayBorder {
    /** border thickness in pixels; 0 or omitted means no border is drawn */
    width?: number;
    /** CSS color string for the border, e.g. '#ffffff' or 'rgba(0,0,0,0.5)' */
    color?: string;
    /** corner radius in pixels; rounds the overlay (and border/shadow) corners */
    radius?: number;
}
/**
 * drop-shadow styling for image and video overlays.
 * all measurements are in output video pixels. every field is optional so
 * callers can set just the parts they care about.
 */
interface OverlayShadow {
    /** CSS color string for the shadow, e.g. 'rgba(0,0,0,0.5)' */
    color?: string;
    /** shadow blur radius in pixels */
    blur?: number;
    /** horizontal shadow offset in pixels (positive moves the shadow right) */
    offsetX?: number;
    /** vertical shadow offset in pixels (positive moves the shadow down) */
    offsetY?: number;
    /**
     * shadow spread in pixels; expands (or contracts, when negative) the shadow
     * silhouette on all sides before blur and offset are applied, mirroring the
     * spread radius of CSS `box-shadow`. a positive spread keeps the shadow
     * visible on every side even when the offset is zero. 0 or omitted matches
     * the previous behavior (pure offset + blur).
     */
    spread?: number;
    /**
     * shadow intensity multiplier; strengthens (or weakens) how dark the shadow
     * reads by accumulating multiple shadow passes. 1 or omitted matches the
     * previous single-pass behavior, values above 1 darken the shadow and values
     * between 0 and 1 lighten it. clamped to a minimum of 0.
     */
    intensity?: number;
}
/**
 * rectangular region, in output video pixels, that limits where an effect is
 * applied. the region spans from the top-left corner (x1, y1) to the
 * bottom-right corner (x2, y2).
 */
interface ChromaKeyRegion {
    /** left edge x in output video pixels */
    x1: number;
    /** top edge y in output video pixels */
    y1: number;
    /** right edge x in output video pixels */
    x2: number;
    /** bottom edge y in output video pixels */
    y2: number;
}
/**
 * green screen (chroma key) configuration for a video media item.
 * during rendering the key color is removed from each frame so a background
 * image shows through. all measurements are unitless percentages unless noted.
 */
interface ChromaKeyConfig {
    /** CSS hex color to key out, e.g. '#00ff00' for green */
    color: string;
    /**
     * base color-distance threshold (0-100). pixels within this distance of the
     * key color become fully transparent. higher values remove more of the frame.
     */
    tolerance: number;
    /**
     * feather band (0-100) beyond the tolerance where pixels fade from
     * transparent to opaque, softening the mask edge. 0 or omitted gives a hard
     * cut at the tolerance boundary.
     */
    softness?: number;
    /**
     * key-color spill suppression (0-100). desaturates the key color that bleeds
     * onto subject edges. 0 or omitted leaves colors untouched.
     */
    spillSuppression?: number;
    /**
     * start of the time range (milliseconds, on the video's own timeline) where
     * keying is active. omitted means the range is open at the start.
     */
    startMs?: number;
    /**
     * end of the time range (milliseconds, on the video's own timeline) where
     * keying is active. omitted means the range is open at the end. frames
     * outside [startMs, endMs) are rendered without keying.
     */
    endMs?: number;
    /**
     * rectangular region (output video pixels) that limits where keying is
     * applied. pixels outside the region keep the original video. omitted keys
     * the whole frame.
     */
    region?: ChromaKeyRegion;
    /** runtime background image shown through the keyed regions (not serialized) */
    backgroundImageFile?: File;
    /** persisted background image filename, resolved to a File at runtime */
    backgroundImageFileName?: string;
}
/**
 * crop configuration for a video media item. during export the selected region
 * (in source video pixels) is drawn centered on a black background sized to the
 * export output dimensions. the region spans the top-left corner (x1, y1) to the
 * bottom-right corner (x2, y2). if the region is larger than the output frame it
 * is scaled down to fit while preserving its aspect ratio.
 *
 * an optional time range (startMs/endMs) limits cropping to part of the clip.
 * when a range is set the whole video is exported, but only frames inside the
 * range are cropped onto black; frames outside the range are left unaffected.
 * when no range is set every frame of the clip is cropped.
 */
interface CropConfig {
    /** left edge x in source video pixels */
    x1: number;
    /** top edge y in source video pixels */
    y1: number;
    /** right edge x in source video pixels */
    x2: number;
    /** bottom edge y in source video pixels */
    y2: number;
    /**
     * start of the time range (milliseconds, on the video's own timeline) where
     * cropping is active. omitted means the range is open at the start.
     */
    startMs?: number;
    /**
     * end of the time range (milliseconds, on the video's own timeline) where
     * cropping is active. omitted means the range is open at the end. frames
     * outside [startMs, endMs) are rendered without cropping.
     */
    endMs?: number;
}
/**
 * title animation direction
 */
type TitleAnimationType = 'none' | 'topDown' | 'bottomUp' | 'fromLeft' | 'fromRight' | 'perspectiveCrawl' | 'captionsTop' | 'captionsMiddle' | 'captionsBottom';
/**
 * title text alignment
 */
type TitleTextAlign = 'left' | 'center' | 'right';
/**
 * configuration for text effect
 */
interface TextEffectConfig {
    text: string;
    font: string;
    fontSize: number;
    color: string;
    bold: boolean;
    italic: boolean;
    strikethrough: boolean;
    shadowEnabled: boolean;
    shadowColor: string;
    shadowOffsetX: number;
    shadowOffsetY: number;
    shadowBlur: number;
    outlineEnabled: boolean;
    outlineColor: string;
    outlineWidth: number;
}

/**
 * Tiled image overlay data for compositing onto video frames
 *
 * Represents a static image overlay that should be composited onto video frames
 * during a specific time range.
 */

interface TiledImage {
    /** Raw image data in RGBA format (Uint8Array) */
    data: Uint8Array;
    /** Width of the original image in pixels */
    width: number;
    /** Height of the original image in pixels */
    height: number;
    /** When the image should start appearing (milliseconds from video start) */
    startTimeMs: number;
    /** How long the image should appear (milliseconds) */
    durationMs: number;
    /** X position on video frame (0-100 for percentage, or pixel values if > 100) */
    x?: number;
    /** Y position on video frame (0-100 for percentage, or pixel values if > 100) */
    y?: number;
    /** Width of the overlay on video (0-100 for percentage, or pixel values if > 100) */
    overlayWidth?: number;
    /** Height of the overlay on video (0-100 for percentage, or pixel values if > 100) */
    overlayHeight?: number;
    /** Z-index for stacking order (lower values drawn first/behind, higher values on top) */
    zIndex: number;
    /** Rotation angle in degrees (0-360) */
    rotation?: number;
    /** Opacity for fade effects (0.0 = transparent, 1.0 = opaque). Optional, defaults to 1.0 for regular images */
    opacity?: number;
    /** Parent video GUID (for frames that belong to a specific video segment). Optional. */
    groupId?: string;
    /** Whether this overlay is a decorative frame effect (requires video to be inset with margins) */
    isFrame?: boolean;
    /** shape of a blur overlay — when set, the region is blurred instead of drawing image data */
    blurShape?: 'rectangle' | 'ellipse';
    /** blur intensity 1-20 for blur overlays (maps to pixel blur radius) */
    blurIntensity?: number;
    /** true when this image overlay is in fullscreen mode (fills entire frame with letterboxing) */
    isFullscreen?: boolean;
    /** clip-path morph shape to apply when compositing this image */
    morphShape?: 'circle' | 'diamond' | 'triangle' | 'star' | 'hexagon' | 'pentagon' | 'cross' | 'arrow';
    /** Duration of fade-in effect in milliseconds (0 = no fade) */
    fadeInDurationMs?: number;
    /** Duration of fade-out effect in milliseconds (0 = no fade) */
    fadeOutDurationMs?: number;
    /** Transition type applied at overlay start (wipe reveal). When set, fadeInDurationMs controls duration. */
    startTransitionType?: string;
    /** Transition type applied at overlay end (wipe reveal). When set, fadeOutDurationMs controls duration. */
    endTransitionType?: string;
    /** Clip rect for wipe reveal transitions during export (pixel values relative to overlay position). */
    clipRect?: {
        x: number;
        y: number;
        width: number;
        height: number;
    };
    /** Visual scale factor in [0,1] for collapse/explode reveal transitions during export. */
    revealScale?: number;
    /** Blink interval in milliseconds — when > 0, overlay toggles on/off at this rate */
    blinkIntervalMs?: number;
    /** Pre-decoded frames for animated GIFs. When present, the compositor picks the correct frame by timestamp. */
    gifFrames?: GifFrameData[];
    /** Total loop duration of the animated GIF in milliseconds (sum of all frame delays). */
    gifTotalDurationMs?: number;
    /** border styling (width, color, corner radius) applied when compositing this overlay */
    border?: OverlayBorder;
    /** drop-shadow styling (color, blur, offset) applied when compositing this overlay */
    shadow?: OverlayShadow;
}
/** A single decoded frame from an animated GIF */
interface GifFrameData {
    /** Raw RGBA pixel data for this frame */
    data: Uint8Array;
    /** Width of this frame in pixels */
    width: number;
    /** Height of this frame in pixels */
    height: number;
    /** Delay before the next frame in milliseconds */
    delayMs: number;
}
/**
 * A decoded video-overlay frame ready to be composited on top of a base frame.
 * Position and size are percentages of the base video dimensions (0-100).
 */
interface VideoOverlayFrame {
    bitmap: ImageBitmap;
    x: number;
    y: number;
    width: number;
    height: number;
    isFullscreen: boolean;
    filterCss?: string;
    /** rotation angle in degrees applied around the overlay's center */
    rotation?: number;
    /** border styling (width, color, corner radius) for this overlay */
    border?: OverlayBorder;
    /** drop-shadow styling (color, blur, offset) for this overlay */
    shadow?: OverlayShadow;
}
/** Provides the video-overlay frames to composite at a given timeline timestamp. */
type VideoOverlayProvider = (timelineMs: number) => Promise<VideoOverlayFrame[]>;
/**
 * Generic interface for video muxing from any video file format
 * Implementations should support specific formats like WebM, MP4, etc.
 */
interface IVideoMuxer {
    /**
     * Add an encoded video frame to the muxer
     */
    addFrame(frame: EncodedFrame$1): void;
    /**
     * Add multiple encoded frames to the muxer
     */
    addFrames(frames: EncodedFrame$1[]): void;
    /**
     * Update the video codec (used when transcoding)
     */
    setVideoCodec(codec: string, codecPrivate?: Uint8Array): void;
    /**
     * Update the audio codec and settings (optional, used when processing audio)
     */
    setAudioCodec?(codec: string, codecPrivate?: Uint8Array, sampleRate?: number, channels?: number): void;
    /**
     * Generate the complete video file as a Blob
     */
    generateVideo(): Blob;
    /**
     * Generate the video file as an ordered list of buffer slices. Useful for
     * direct streaming write to a `WritableStream` /
     * `FileSystemWritableFileStream` without materializing a Blob, and for
     * producing outputs larger than the browser's ~2 GB contiguous
     * ArrayBuffer limit. The slices are valid `BlobPart` values.
     */
    generateVideoParts(): Uint8Array[];
}
/**
 * Video encoding options for muxing
 */
interface VideoEncodingOptions {
    width: number;
    height: number;
    duration: number;
    timecodeScale?: number;
    videoCodec?: string;
    videoCodecPrivate?: Uint8Array;
    audioCodec?: string;
    audioCodecPrivate?: Uint8Array;
    audioCodecState?: Uint8Array;
    audioChannels?: number;
    audioSampleRate?: number;
    videoTrackName?: string;
    tiledImages?: TiledImage[];
}
/**
 * Encoded video frame data
 */
interface EncodedFrame$1 {
    data: Uint8Array;
    timestamp: number;
    isKeyFrame: boolean;
    duration: number;
    compositionOffset?: number;
    trackNumber?: number;
}

/**
 * WebM file muxer - creates WebM files from video frames and metadata
 *
 * ### Tiled Images (Overlays) Support - NOT YET IMPLEMENTED
 *
 * LIMITATION: The current muxer receives already-encoded video frames (VP8/VP9 data).
 * Compositing images requires decoded frames (ImageBitmap or raw pixels). The proper
 * implementation would require:
 *
 * 1. **Decode** already-encoded frames using WebCodecs VideoDecoder
 * 2. **Composite** tiled images onto the decoded frames using canvas
 * 3. **Re-encode** the composited frames using WebCodecs VideoEncoder
 * 4. **Add** re-encoded frames to muxer
 *
 * This would be implemented at the VideoEditor level, before frames reach the muxer.
 * For now, the muxer infrastructure accepts tiledImages but does not composite them.
 *
 * TODO: Implement frame-level compositing in VideoEditor.generateEditedVideo():
 * - Hook into the frame extraction/filtering process
 * - For each frame with overlapping images, decode → composite → re-encode
 * - Use frameCompositor service for canvas-based image composition
 * - Return composite frames to muxer
 */
declare class WebMMuxer implements IVideoMuxer {
    private width;
    private height;
    private duration;
    private timecodeScale;
    private videoCodec;
    private videoCodecPrivate?;
    private audioCodec?;
    private audioCodecPrivate?;
    private audioCodecState?;
    private audioChannels;
    private audioSampleRate;
    private videoTrackName;
    private frames;
    private tiledImages;
    constructor(options: VideoEncodingOptions);
    /**
     * Update the video codec (used when transcoding)
     */
    setVideoCodec(codec: string, codecPrivate?: Uint8Array): void;
    /**
     * Update the audio codec and related settings
     */
    setAudioCodec(codec: string, codecPrivate?: Uint8Array, sampleRate?: number, channels?: number): void;
    /**
     * Add an encoded video frame to the muxer
     */
    addFrame(frame: EncodedFrame$1): void;
    /**
     * Add multiple encoded frames to the muxer
     */
    addFrames(frames: EncodedFrame$1[]): void;
    /**
     * Get images that need to be composited for a specific frame timestamp
     */
    getCompositeImagesForFrame(frameTimeMs: number): TiledImage[];
    /**
     * Generate the complete WebM file as a Blob.
     *
     * Output is assembled from many small parts so multi-GB Blobs are
     * supported on browsers that allow it; no single contiguous Uint8Array of
     * the full output is ever allocated.
     */
    generateVideo(): Blob;
    /**
     * Generate the WebM file as an ordered list of buffer slices. Useful for
     * direct streaming write to a `WritableStream` /
     * `FileSystemWritableFileStream` without materializing a Blob.
     */
    generateVideoParts(): Uint8Array[];
    private writeEBMLHeader;
    private writeSegment;
    /**
     * Emit the Segment element as an ordered list of buffer slices.
     * The Segment uses an UNKNOWN size marker, which lets us stream its
     * children (SeekHead, Info, Tracks, Clusters, Cues) without ever
     * concatenating them into a single buffer.
     */
    private getSegmentParts;
    private writeSeekHead;
    private writeSeekEntry;
    private writeDurationCues;
    private writeInfo;
    private writeTracks;
    private writeVideoTrackEntry;
    private writeAudioTrackEntry;
    private writeAudioSettings;
    private writeVideoSettings;
    private writeClusters;
    private getClusterParts;
    private writeCluster;
    private writeSimpleBlock;
    private writeElement;
    private encodeElementId;
    private encodeVarInt;
    private writeUint;
    private writeInt;
    private writeFloat;
    private writeString;
    private concatenate;
    private getTotalSize;
}

/**
 * MP4 file muxer - creates MP4 files from video frames and metadata
 */
declare class MP4Muxer implements IVideoMuxer {
    private width;
    private height;
    private duration;
    private timecodeScale;
    private audioChannels;
    private audioSampleRate;
    private videoCodec;
    private audioCodec;
    private videoCodecPrivate?;
    private audioCodecPrivate?;
    private frames;
    private nalLengthSize;
    constructor(options: VideoEncodingOptions);
    /**
     * Add an encoded video frame to the muxer
     */
    addFrame(frame: EncodedFrame$1): void;
    /**
     * Add multiple encoded frames to the muxer
     */
    addFrames(frames: EncodedFrame$1[]): void;
    /**
     * Update the video codec (used when transcoding)
     * For H.264 (avc1), codecPrivate should contain the avcC box data
     */
    setVideoCodec(codec: string, codecPrivate?: Uint8Array): void;
    /**
     * Update the audio codec and settings (used when transcoding)
     * For Opus (Opus), codecPrivate should contain the dOps box data (OpusHead)
     * For AAC (mp4a), codecPrivate should contain the esds box data
     */
    setAudioCodec(codec: string, codecPrivate?: Uint8Array, sampleRate?: number, channels?: number): void;
    /**
     * Generate the complete MP4 file as a Blob.
     *
     * Output is assembled from many parts so multi-GB Blobs are supported on
     * browsers that allow it; no single contiguous Uint8Array of the full
     * output is ever allocated.
     */
    generateVideo(): Blob;
    /**
     * Generate the MP4 file as an ordered list of buffer slices. Useful for
     * direct streaming write to a `WritableStream` / `FileSystemWritableFileStream`
     * without materializing a Blob.
     */
    generateVideoParts(): Uint8Array[];
    /**
     * Write ftyp box (file type box)
     */
    private writeFtyp;
    /**
     * Write moov box (movie metadata box)
     */
    private writeMovieBox;
    /**
     * Write mvhd box (movie header)
     * ISO 14496-12 §8.2.2: Movie Header Box
     * Emits version 1 (64-bit duration) when duration exceeds uint32 max.
     */
    private writeMvhd;
    /**
     * Write trak box (track box)
     */
    private writeTrak;
    /**
     * Compute the ctts shift needed to make all composition offsets non-negative (Apple-compatible).
     * Apple H.265 (iPhone) uses ctts version 0 (unsigned) with a constant shift added to all offsets.
     * This method computes that shift as |min(PTS - DTS)| across all frames, or 0 if no shift needed.
     */
    private computeCttsShiftUnits;
    /**
     * Write edts (edit box) for video track to handle timestamp offsets.
     * When cttsShiftUnits > 0, an edit list is written so the player starts at the right position
     * after the Apple-style ctts shift is applied (media_time = cttsShiftUnits skips the delay).
     */
    private writeEdtsForVideo;
    /**
     * Write tkhd box (track header)
     */
    private writeTkhd;
    /**
     * Write mdia box (media box)
     */
    private writeMdia;
    /**
     * Write mdhd box (media header)
     * Emits version 1 (64-bit duration) when duration exceeds uint32 max.
     */
    private writeMdhd;
    /**
     * Write hdlr box (handler)
     */
    private writeHdlr;
    /**
     * Write minf box (media information box)
     */
    private writeMinf;
    /**
     * Write vmhd box (video media header)
     */
    private writeVmhd;
    /**
     * Write smhd box (sound media header)
     */
    private writeSmhd;
    /**
     * Write dinf box (data information box)
     */
    private writeDinf;
    /**
     * Write stbl box (sample table box)
     */
    private writeStbl;
    /**
     * Write stsd box (sample description box)
     */
    private writeStsd;
    /**
     * Convert Matroska codec ID to MP4 codec string
     */
    private getMP4CodecString;
    /**
     * Write video sample entry
     */
    private writeVideoSampleEntry;
    /**
     * Write avcC box (AVC Decoder Configuration Record)
     * This box is required for H.264 in MP4 containers
     */
    private writeAvcCBox;
    private writeHvcCBox;
    /**
     * Write audio sample entry (mp4a box for AAC, Opus box for Opus)
     * ISO 14496-14 §5.6.1: For AAC, must contain an esds box with decoder configuration
     * RFC 8485: For Opus, uses 'Opus' sample entry with dOps box
     */
    private writeAudioSampleEntry;
    /**
     * Write Opus sample entry per RFC 8485
     */
    private writeOpusSampleEntry;
    /**
     * Write standard MP4 audio sample entry (mp4a for AAC)
     */
    private writeMP4AudioSampleEntry;
    /**
     * Write esds box (Elementary Stream Descriptor)
     * ISO 14496-14 §5.6.1: Required for AAC audio in MP4
     *
     * Takes AudioSpecificConfig from WebCodecs and builds full esds box structure
     */
    private writeEsdsBox;
    /**
     * Write dOps box (Opus Specific Box)
     * RFC 8485 §4.1: Required for Opus audio in MP4/ISOBMFF
     * The input should be OpusHead data from WebCodecs
     */
    private writeDOpsBox;
    private convertOpusHeadToDOpsPayload;
    /**
     * Write stts box (decoding time-to-sample)
     * CRITICAL: Supports variable frame durations (e.g., gap-filling extended frames)
     */
    private writeStts;
    /**
     * Write stsc box (sample-to-chunk)
     */
    private writeStsc;
    /**
     * Write stsz box (sample size)
     */
    private writeStsz;
    /**
     * Write stco box (chunk offset)
     */
    private writeStco;
    /**
     * Write stss box (sync sample table / keyframe table)
     * ISO 14496-12 §8.6.2: Identifies frames that are sync samples (random access points)
     * For H.264, sync samples are IDR frames (NAL type 5)
     * If this box is absent, ALL samples are treated as sync samples
     */
    private writeStss;
    /**
     * Write ctts box (composition time to sample)
     * ISO 14496-12 §8.6.1.3: Provides the offset between decoding time (DTS) and composition/presentation time (PTS)
     * Required for H.264 videos with B-frames where decode order != display order
     */
    private writeCtts;
    /**
     * Write mvex box (movie extends)
     */
    private writeMvex;
    /**
     * Write mdat box (media data box)
     *
     * Kept for back-compat; callers that can stream output should prefer
     * `writeMediaDataBoxParts` which avoids allocating one buffer for the
     * entire mdat payload.
     */
    private writeMediaDataBox;
    /**
     * Emit the mdat box as a list of buffer slices: `[header, ...frameData]`.
     * Frame payloads are passed by reference (no copy).
     *
     * Uses the standard 8-byte mdat header. For payloads exceeding 4 GiB the
     * box-size and stco offsets would both need 64-bit (largesize + co64); we
     * throw here rather than silently producing a truncated file. Multi-GB
     * outputs up to ~4 GiB total are supported.
     */
    private writeMediaDataBoxParts;
    private writeUdta;
    /**
     * Write a 4-character string to the buffer
     */
    private writeString;
    /**
     * Calculate total size needed for all parts
     */
    private getTotalSize;
    /**
     * Parse avcC box to extract configuration and validate structure
     * Returns null if invalid
     */
    private parseAvcCBox;
    /**
     * Get NAL unit type from first byte of NAL unit
     * H.264 spec Table 7-1: NAL unit type codes
     */
    private getNALUnitType;
}

/**
 * Helpers for building "convert this video" jobs:
 *   - source-format predicates (MP4 / WebM / remux candidate)
 *   - shared bitrate and frame-rate preset lists
 *   - `requiresReencode()` to decide whether an override set forces
 *     re-encoding (and therefore disqualifies the remux fast-path).
 *
 * Pure: no DOM, no library state. Safe to call from worker contexts.
 */
/** A bitrate preset entry: target bits-per-second plus a display label. */
interface BitratePreset {
    bps: number;
    label: string;
}
/** Standard bitrate choices in bits/sec, ordered high-to-low. */
declare const BITRATE_PRESETS: readonly BitratePreset[];
/** Standard frame-rate choices, ordered high-to-low. */
declare const FPS_PRESETS: readonly number[];
/** Format a frame-rate as a human-readable label (e.g. `29.97 fps`). */
declare function formatFps(fps: number): string;
/** lower-cased file extension (without the leading dot), or empty string. */
declare function getFileExtension(file: File): string;
/** True when the file's extension indicates an MP4 / M4V source. */
declare function isMp4Source(file: File): boolean;
/** True when the file's extension indicates a WebM source. */
declare function isWebMSource(file: File): boolean;
/**
 * True when the file's extension indicates a container that the remuxer can
 * potentially rewrap (MKV family or QuickTime / MOV). The actual codec
 * compatibility is verified later by `probeRemuxStrategy()`.
 */
declare function isRemuxCandidateSource(file: File): boolean;
/** Overrides that, when supplied, force the export pipeline to re-encode. */
interface ConvertOverrides {
    /** target output width in pixels */
    width?: number;
    /** target output height in pixels */
    height?: number;
    /** target video bitrate in bits-per-second */
    bitrate?: number;
    /** target frame rate in frames-per-second */
    frameRate?: number;
}
/**
 * True when the supplied overrides force re-encoding (and therefore prevent
 * the remux fast-path). Any of resize, bitrate change, or frame-rate change
 * counts; a target resolution that exactly matches the source is treated as
 * "no resize" when `sourceWidth` / `sourceHeight` are provided.
 */
declare function requiresReencode(overrides: ConvertOverrides, source?: {
    width?: number;
    height?: number;
}): boolean;

/**
 * Remuxer: rewrap a source video into a different container without
 * re-encoding when codecs allow it.
 *
 * Strategy:
 *   - .mp4 / .m4v / .webm: already playable, no work required.
 *   - .mkv / .mka / .mks / .mov / .qt with a compatible codec pair: remux
 *     packets into MP4 or WebM in one pass.
 *   - anything else: caller should fall back to a full transcode via the
 *     export pipeline.
 *
 * The remuxer is container-level work only; it never decodes or re-encodes
 * samples. It is unrelated to any streaming/playback target and can be used
 * any time a host needs an MP4 or WebM in place of an MKV/MOV source.
 */

/** Result of probing a file for remux readiness. */
type RemuxStrategy = {
    kind: 'native';
} | {
    kind: 'remux-mp4';
    reason: string;
} | {
    kind: 'remux-webm';
    reason: string;
} | {
    kind: 'remux-mp4-transcode-audio';
    reason: string;
    targetAudioCodec: 'aac';
} | {
    kind: 'remux-webm-transcode-audio';
    reason: string;
    targetAudioCodec: 'opus';
} | {
    kind: 'transcode';
    reason: string;
};
/**
 * Streaming targets that may impose codec constraints beyond "is it a valid
 * container". When supplied to `isRemuxable` / `probeRemuxStrategy`, sources
 * that don't satisfy the target's compatibility rules are rejected so the
 * caller falls back to a full transcode.
 *
 * - `'webrtc'`: video must be a WebRTC-negotiable codec at 8-bit SDR. HEVC,
 *   10-bit, and HDR sources are rejected.
 */
type StreamingType = 'webrtc';
/** Options for `isRemuxable`. */
interface IsRemuxableOptions {
    /**
     * Conversion overrides the caller plans to apply. If any of these forces a
     * re-encode (resize, bitrate, frame-rate), the remux fast-path is not
     * available and this helper returns null without probing.
     */
    overrides?: ConvertOverrides;
    /** Source dimensions; lets `requiresReencode` treat "resize to source" as a no-op. */
    source?: {
        width?: number;
        height?: number;
    };
    /**
     * If true, require the host browser to natively play the chosen
     * container/codec combo via `<video>.canPlayType`. Forwarded to
     * `probeRemuxStrategy`.
     */
    requireBrowserPlayback?: boolean;
    /**
     * Streaming destination for the remuxed output. When set, the remuxer
     * additionally verifies that the source bitstream is compatible with that
     * transport: e.g. `'webrtc'` rejects HEVC, 10-bit, and HDR sources because
     * WebRTC packetizers cannot carry them. Callers should fall back to a
     * full transcode when this returns null.
     */
    streaming?: StreamingType;
}
/**
 * One-shot check: "can this file be remuxed under the caller's planned
 * overrides?". Combines the candidate-extension test, the override
 * re-encode test, and the codec probe, returning the resulting strategy on
 * success or null when the caller must fall back to a full transcode (or
 * when the source is already native and needs no work).
 */
declare function isRemuxable(file: File, options?: IsRemuxableOptions): Promise<RemuxStrategy | null>;
/** Progress callback for remux operations (0-100). */
type RemuxProgressCallback = (percent: number) => void;
/** Result of an attempted remux. */
interface RemuxResult {
    blob: Blob;
    mimeType: string;
    extension: 'mp4' | 'webm';
}
/** Options for `remuxFile`. */
interface RemuxOptions {
    /** progress reporter, 0-100 */
    onProgress?: RemuxProgressCallback;
    /**
     * if true, require the host browser to natively play the target
     * container/codec combo via `<video>.canPlayType`. defaults to false; set
     * this when the output is destined for direct `<video>` playback or
     * `captureStream()` based pipelines.
     */
    requireBrowserPlayback?: boolean;
    /**
     * Streaming destination for the remuxed output. When set, sources that
     * the transport cannot carry (e.g. HEVC over WebRTC) cause `remuxFile`
     * to return null so the caller can fall back to a full transcode.
     */
    streaming?: StreamingType;
}
/**
 * Decide whether a file can be remuxed, must be transcoded, or is already
 * playable as-is. Cheap: only reads container metadata.
 *
 * Pass `requireBrowserPlayback: true` to additionally require the host
 * browser can natively play the chosen container/codec combination (useful
 * for `<video>`-based pipelines like `captureStream`). Pass `streaming` to
 * additionally require the source bitstream is carryable by that transport
 * (e.g. `'webrtc'` rejects HEVC, 10-bit, and HDR sources).
 */
declare function probeRemuxStrategy(file: File, options?: {
    requireBrowserPlayback?: boolean;
    streaming?: StreamingType;
}): Promise<RemuxStrategy>;
/**
 * Remux a file's encoded packets into a different container without
 * re-encoding. Returns null if the file is not remuxable (caller should fall
 * back to a full transcode via `runExport`).
 *
 * The output Blob is built from many small parts and is not bound by the
 * browser's ~2 GB contiguous ArrayBuffer limit. Sources that remux into a
 * multi-GB output succeed as long as the browser's underlying Blob storage
 * has room.
 */
declare function remuxFile(file: File, options?: RemuxOptions): Promise<RemuxResult | null>;

/**
 * Shared codec types and interfaces
 * Defines the standard interface that all video codecs (VP8, VP9, H.264) must implement
 */
/**
 * Represents a decoded video frame
 */
interface DecodedFrame {
    bitmap: ImageBitmap;
    timestamp: number;
    isDisplayable?: boolean;
}
/**
 * Represents an encoded video frame (output from encoder)
 */
interface EncodedFrame {
    data: Uint8Array;
    timestamp: number;
    isKeyFrame: boolean;
    duration: number;
}
/**
 * Options for initializing a codec encoder
 */
interface CodecEncoderOptions {
    width: number;
    height: number;
    bitrate?: number;
    framerate?: number;
    keyframeInterval?: number;
}
/**
 * Configuration for encoding operations
 */
interface EncoderServiceConfig {
    codec: 'vp8' | 'vp9' | 'h264';
    width: number;
    height: number;
    bitrate?: number;
    framerate?: number;
    keyframeInterval?: number;
}
/**
 * Standard interface for all video codec implementations
 * All codec classes (VP8Codec, VP9Codec, H264Codec) must implement this interface
 * Supports both decoding and encoding operations
 */
interface IVideoCodec {
    /**
     * Initialize the codec decoder
     * Must be called before any decode operations
     */
    initialize(): Promise<void>;
    /**
     * Decode a single video frame
     *
     * @param frameData - The encoded frame data
     * @param timestamp - Frame timestamp in milliseconds
     * @param isKeyFrame - Whether this is a keyframe
     * @param isDisplayable - Whether frame should be displayed (for compatibility with VP9 ALTREF)
     * @param duration - Optional frame duration in milliseconds
     */
    decodeFrame(frameData: Uint8Array, timestamp: number, isKeyFrame: boolean, isDisplayable?: boolean, duration?: number): Promise<void>;
    /**
     * Flush the decoder to ensure all pending frames are processed
     * Must be called before retrieving frames to ensure all are ready
     */
    flush(): Promise<void>;
    /**
     * Get all decoded frames
     * Should be called after flush() to ensure all frames are ready
     */
    getDecodedFrames(): DecodedFrame[];
    /**
     * Clear the decoded frames buffer
     */
    clearFrames(): void;
    /**
     * Check if a frame at a given timestamp is displayable
     * VP9: Uses WebCodecs output behavior to detect show_frame flag
     * VP8/H264: All frames are displayable (returns true)
     */
    isFrameDisplayable?(timestamp: number): boolean;
    /**
     * Check if the decoder is still usable
     * Returns false if the decoder is closed or in an error state
     */
    isUsable(): boolean;
    /**
     * Initialize the codec encoder
     * Must be called before any encode operations
     *
     * @param options - Encoder configuration options
     */
    initializeEncoder(options: CodecEncoderOptions): Promise<void>;
    /**
     * Check if the encoder is initialized and ready for use
     */
    isEncoderReady(): boolean;
    /**
     * Encode a video frame (converts raw pixel data to encoded bitstream)
     * Only callable after initializeEncoder() is called
     *
     * @param frame - VideoFrame with raw pixel data to encode
     * @param timestamp - Frame timestamp in milliseconds
     * @param isKeyFrame - Force this frame to be encoded as a keyframe
     */
    encodeFrame(frame: VideoFrame, timestamp: number, isKeyFrame?: boolean): Promise<void>;
    /**
     * Flush the encoder to ensure all pending frames are processed
     * Should be called after all encodeFrame() calls to finalize the encoding
     */
    flushEncoder(): Promise<void>;
    /**
     * Get all encoded frames
     * Should be called after flushEncoder() to retrieve the encoded output
     */
    getEncodedFrames(): EncodedFrame[];
    /**
     * Get codec-specific private data (e.g., avcC box for H.264, extradata for VP8/VP9)
     * Required for muxing, contains codec initialization data
     */
    getCodecPrivateData(): Uint8Array | null;
    /**
     * Close and cleanup the codec, freeing all resources
     */
    close(): void;
}

/**
 * Decoder Service - Abstraction layer for video frame decoding
 *
 * Provides efficient decoding for both single frames and batch operations.
 * Automatically selects the appropriate decoder based on codec type.
 *
 * This service manages:
 * - Single-frame decoding for overlay processing (uses FrameDecoder)
 * - Batch frame decoding for thumbnails/playback (uses specialized codec decoders)
 * - Decoder lifecycle and resource management
 * - Codec detection and appropriate decoder selection
 */

interface CodecServiceConfig {
    matroskaId: string;
    webCodecsCodec?: string;
    width: number;
    height: number;
    codecPrivate?: Uint8Array;
    requiresKeyframeAfterConfigure?: boolean;
    codecType: VideoCodecType;
}
/**
 * DecoderService - High-level decoder management
 *
 * Provides unified interface for both single-frame and batch decoding.
 */
declare class CodecService {
    private frameDecoder;
    private batchDecoder;
    private config;
    private decodeQueue;
    constructor(config: CodecServiceConfig);
    /**
     * Convert Matroska codec ID to WebCodecs codec string
     */
    private getMatroskaId;
    /**
     * Create the appropriate codec decoder for batch operations
     */
    private createMuxerDecoder;
    /**
     * Initialize the frame decoder for single-frame operations
     */
    private initializeFrameDecoder;
    /**
     * Decode a single frame to ImageBitmap (for overlay processing)
     */
    decodeFrame(encodedData: Uint8Array, timestamp: number, isKeyFrame: boolean): Promise<ImageBitmap>;
    /**
     * Decode multiple video frames in batch (for thumbnails/playback)
     * Uses optimized muxer decoders with frame collection and caching
     * CRITICAL: Operations are serialized to prevent parallel decode requests from interfering
     */
    decodeVideoFrames(frames: VideoFrame$1[]): Promise<DecodedVideoFrame[]>;
    /**
     * Internal method that performs the actual decoding
     * This is called after acquiring the decode mutex
     */
    private performDecode;
    /**
     * Check if a frame at a given timestamp is displayable
     * VP9: Uses WebCodecs output behavior to detect show_frame flag
     * VP8/H264: All frames are displayable (returns true)
     */
    isFrameDisplayable(timestamp: number): boolean;
    /**
     * Close only the batch decoder (used between windowed decode operations)
     */
    closeBatchDecoder(): void;
    /**
     * Close the frame decoder and free resources
     */
    close(): Promise<void>;
}

/**
 * Codec Utilities
 * Helper functions for codec support detection and conversion
 */
/**
 * Ordered fallback list of H.264 codec strings (highest profile/level first).
 * Used when a specific source codec string isn't accepted by the browser — we
 * pick whichever variant the browser does accept. The actual emitted bitstream
 * depends on resolution/bitrate, not the requested codec string.
 */
declare const H264_CODEC_FALLBACKS: readonly string[];
/**
 * Check if a codec is supported for encoding, and return the working variant
 * Returns the supported codec string, or null if none are supported
 */
declare function getEncoderCodec(codec: string, width: number, height: number): Promise<string | null>;
/**
 * Checks whether this browser can encode video using the transcoding pipeline.
 * Tests H.264 first (used for MP4 export), then VP9 as fallback.
 * Firefox reports isConfigSupported=true and can encode small frames but fails at real
 * video resolutions. Chromium-based browsers are required for reliable transcoding support.
 * Returns true only if running in a Chromium-based browser AND a codec is available.
 */
declare function checkTranscodingSupport(): Promise<boolean>;
/**
 * Convert Matroska codec ID to WebCodecs codec string
 * Returns the source codec for decoding, not necessarily for encoding
 */
declare function getWebCodecsCodec(mkvCodec: string, codecPrivate?: Uint8Array): string;

declare function isH264Codec(codecType: VideoCodecType | undefined): boolean;
declare function isH265Codec(codecType: VideoCodecType | undefined): boolean;
/**
 * Map a raw codec string from any demuxer to a short human-friendly
 * label (`H.264`, `H.265`, `VP9`, `VP8`, `AV1`). MKV/WebM demuxers
 * report codecs like `V_MPEG4/ISO/AVC` while MP4 reports the RFC 6381
 * form (`avc1.42E01E`); this helper accepts both.
 *
 * Returns `null` when the codec is unknown or missing so callers can
 * omit the label entirely instead of showing a placeholder.
 */
declare function getCodecLabel(codec: string | undefined | null): string | null;

/**
 * Frame Decoder Type Definitions
 * Configuration and interfaces for video frame decoding
 */

/**
 * Configuration for initializing a FrameDecoder
 */
interface DecoderConfig {
    /** Codec string (e.g., "vp09.00.10.08", "avc1.42001e", "vp8") */
    codec: string;
    /** Video width in pixels */
    width: number;
    /** Video height in pixels */
    height: number;
    /** Codec-specific initialization data (e.g., avcC for H264) */
    description?: Uint8Array;
    /** Whether codec requires a keyframe after configure() */
    requiresKeyframeAfterConfigure?: boolean;
    /**  for codec-specific behavior */
    codecType: VideoCodecType;
}

/**
 * Frame Decoder - Decodes encoded video frames to ImageBitmap using WebCodecs
 * Handles VP8, VP9, H264 and other supported codecs
 */

declare class FrameDecoder {
    private decoder;
    private config;
    private decodedFrames;
    private requiresKeyframeAfterConfigure;
    private seenFirstKeyframe;
    private pendingDecodes;
    constructor(config: DecoderConfig);
    /**
     * Initialize the decoder with the given codec configuration
     */
    initialize(): Promise<void>;
    /**
     * Decode a single encoded frame
     * Returns a promise that resolves when the frame is decoded
     */
    decodeFrame(encodedData: Uint8Array, timestamp: number, isKeyFrame: boolean): Promise<ImageBitmap>;
    /**
     * Handle decoded video frame output
     */
    private handleDecodedFrame;
    /**
     * Close the decoder and free resources
     */
    close(): void;
}

/**
 * FrameDecoderManager - Centralized stateful video frame decoder for multi-segment export
 *
 * # Problem Solved
 * When exporting video projects with multiple segments from the same source file (e.g., split/trimmed video),
 * we need efficient frame extraction without recreating decoders for each segment. This manager maintains
 * decoder state and frame metadata across multiple segment reads, enabling fast sequential frame extraction.
 *
 * # Architecture Overview
 * - **One manager instance per unique video source file** (identified by filename + filesize)
 * - **Persistent decoder state** - keeps WebCodecs VideoDecoder open across multiple segment reads
 * - **Frame metadata indexing** - loads all frame timestamps + keyframe positions at initialization
 * - **Efficient seeking** - forward seeks continue from current position, backward seeks restart from beginning
 * - **Frame cache** (currently unused) - reserved for future decoded bitmap caching from last keyframe
 *
 * # Key Components
 * 1. **Frame Index** (`allFrames[]`):
 *    - Loaded once during `initialize()` - contains metadata for ALL frames in source video
 *    - Each frame: { timestamp, isKeyFrame, data (encoded), duration, trackNumber }
 *    - Enables O(n) seeking to any timestamp without re-demuxing
 *
 * 2. **Keyframe Index** (`keyframePositions[]`):
 *    - Sorted array of keyframe timestamps for fast lookup
 *    - Used for keyframe snapping (finding nearest keyframe to trim point)
 *    - Critical for H.264 GOP structure (decoders must start at keyframes)
 *
 * 3. **Position Tracking**:
 *    - `currentPosition`: Current frame timestamp in ms (where we are in the video)
 *    - `lastKeyframePosition`: Last keyframe timestamp (for cache invalidation)
 *
 * 4. **WebCodecs VideoDecoder** (currently configured but unused):
 *    - Created during `initialize()` with codec configuration
 *    - Reserved for future decoded bitmap support (via `getCurrentFrame()`)
 *    - Current use case only needs raw encoded frames (via `getCurrentRawFrame()`)
 *
 * # Usage Pattern (Multi-Segment Export)
 * ```typescript
 * // VideoExporter creates one manager per unique source file
 * const manager = new FrameDecoderManager({
 *   videoSourceName: 'video.mp4',
 *   videoSourceSize: 123456,
 *   demuxer,
 *   videoCodec: 'V_MPEG4/ISO/AVC',
 *   videoCodecPrivate: spsNals,
 *   width: 1920,
 *   height: 1080
 * });
 * await manager.initialize(); // Load frame index (once per source file)
 *
 * // Extract frames for segment 1 (e.g., 0-25000ms)
 * await manager.seekToTimestamp(0);
 * const seg1Frames = [];
 * do {
 *   const frame = manager.getCurrentRawFrame();
 *   if (frame) seg1Frames.push(frame);
 * } while (await manager.moveNext() && manager.getCurrentTimestamp() < 25000);
 *
 * // Extract frames for segment 2 (e.g., 35900-69233ms) - REUSES SAME MANAGER
 * await manager.seekToTimestamp(35900); // Forward seek from 25000ms
 * const seg2Frames = [];
 * do {
 *   const frame = manager.getCurrentRawFrame();
 *   if (frame) seg2Frames.push(frame);
 * } while (await manager.moveNext() && manager.getCurrentTimestamp() < 69233);
 *
 * await manager.close(); // Clean up when done with ALL segments from this source
 * ```
 *
 * # Seeking Behavior
 * - **Forward seek** (`targetMs > currentPosition`): O(n) scan from current position to target
 *   - Efficient for sequential segment reads (segment 2 after segment 1)
 * - **Backward seek** (`targetMs < currentPosition`): Restarts from beginning (rare in export)
 *   - Resets decoder state and scans from 0ms to target
 * - **Same position** (`targetMs === currentPosition`): Snaps to nearest actual frame timestamp
 *   - Handles edge case where target exactly matches current position
 *
 * # Frame Extraction Methods
 * - `getCurrentRawFrame()`: Returns VideoFrame with **encoded data** (current use case)
 *   - Frame contains: { data: Uint8Array, timestamp, isKeyFrame, duration }
 *   - No decoding - just metadata + encoded bitstream
 *   - Used by FrameProcessor to re-encode frames
 *
 * - `getCurrentFrame()`: Returns **decoded ImageBitmap** (future use case, currently unused)
 *   - Would require calling `decodeFrame()` method (currently disabled)
 *   - Reserved for overlay composition or passthrough optimization
 *
 * # Performance Characteristics
 * - **Initialization**: O(n) - loads all frame metadata (one-time cost per source file)
 * - **Forward seek**: O(n) - scans from current position (typically fast for sequential reads)
 * - **Backward seek**: O(n) - scans from beginning (avoided in sequential export)
 * - **Frame extraction**: O(1) - direct array lookup by current index
 * - **Memory**: ~100KB per 1000 frames (metadata only, no decoded bitmaps stored)
 *
 * # Integration with VideoExporter
 * VideoExporter creates one FrameDecoderManager per unique source file and reuses it across
 * all segments from that source. This avoids recreating decoders and re-loading frame metadata
 * for each segment, significantly improving multi-segment export performance.
 *
 * Example: Project with 3 segments from same video file
 * - Segment 1: 0-25000ms → manager.seekToTimestamp(0), extract 750 frames
 * - Segment 2: 35900-69233ms → manager.seekToTimestamp(35900), extract 1000 frames (forward seek!)
 * - Segment 3: 80000-100000ms → manager.seekToTimestamp(80000), extract 600 frames (forward seek!)
 * - Total: ONE manager initialization, THREE efficient forward seeks
 *
 * # Future Enhancements
 * - Enable decoded bitmap caching for overlay composition (currently disabled)
 * - Binary search seeking using keyframe index (O(log n) instead of O(n))
 * - LRU cache for decoded frames (evict old frames when memory pressure)
 */

interface FrameDecoderManagerConfig {
    videoSourceName: string;
    videoSourceSize: number;
    demuxer: IVideoDemuxer;
    videoCodec: string;
    videoCodecPrivate?: Uint8Array;
    width: number;
    height: number;
}
declare class FrameDecoderManager {
    private config;
    private decoder;
    private currentIndex;
    private lastKeyframePosition;
    private frameCache;
    private allFrames;
    private keyframePositions;
    private decodePromises;
    private isInitialized;
    constructor(config: FrameDecoderManagerConfig);
    /**
     * initialize decoder and load frame index
     */
    initialize(): Promise<void>;
    /**
     * seek to specific timestamp
     * forward seek = scan from current index, backward seek = restart from 0
     */
    seekToTimestamp(targetMs: number): Promise<void>;
    /**
     * get current decoded frame (from cache)
     */
    getCurrentFrame(): ImageBitmap | null;
    /**
     * get current raw frame with encoded data
     * useful for passing to processors that need the encoded data
     */
    getCurrentRawFrame(): VideoFrame$1 | null;
    /**
     * move to next frame position
     * returns false if at end of stream
     * NOTE: does not decode - decoding is lazy via getCurrentFrame()
     */
    moveNext(): Promise<boolean>;
    /**
     * get current position in ms
     */
    getCurrentTimestamp(): number;
    /**
     * get video source name (for manager identification)
     */
    getVideoSourceName(): string;
    /**
     * get video source size (for manager identification)
     */
    getVideoSourceSize(): number;
    /**
     * check if this manager is for the given video source
     */
    isForVideoSource(name: string, size: number): boolean;
    getKeyframeTimestampBefore(targetMs: number): number;
    /**
     * close decoder and free resources
     */
    close(): Promise<void>;
    private seekFromBeginning;
    private seekForward;
    private decodeFrame;
    private handleDecodedFrame;
    private handleDecoderError;
    private findPriorKeyframeIndex;
    private clearCache;
}

/**
 * Frame Encoder Type Definitions
 * Configuration and interfaces for video frame encoding
 */
/**
 * Encoder latency mode
 * - 'quality': Better output quality, slower encoding
 * - 'realtime': Faster encoding, lower quality
 */
type EncoderLatencyMode = 'quality' | 'realtime';
/**
 * Configuration for initializing a FrameEncoder
 */
interface EncoderConfig {
    /** Codec string (e.g., "vp8", "vp9", "avc1.42001e", "hev1...") */
    codec: string;
    /** Video width in pixels */
    width: number;
    /** Video height in pixels */
    height: number;
    /** Target frame rate (frames per second) */
    frameRate?: number;
    /** Target bitrate (bits per second) */
    bitrate?: number;
    /** Encoder quality mode: 'quality' = better output, slower | 'realtime' = faster, lower quality */
    quality?: EncoderLatencyMode;
    /** Whether to snap to nearest keyframe when trimming (affects partial transcode) */
    needsSnapToKeyFrame?: boolean;
    /** Source video codec private data (e.g., avcC box) for re-use */
    sourceCodecPrivate?: Uint8Array;
}
/**
 * Encoded frame data returned by the encoder
 */
interface EncodedFrameData {
    /** Encoded frame data bytes */
    data: Uint8Array;
    /** Frame timestamp in microseconds */
    timestamp: number;
    /** Whether this is a keyframe */
    isKeyFrame: boolean;
    /** Frame duration in microseconds */
    duration: number;
}

/**
 * Frame Encoder - Encodes ImageBitmap frames back to video data using WebCodecs
 * Handles VP8, VP9, H264 and other supported codecs
 */

declare class FrameEncoder {
    private encoder;
    private config;
    private encodedFrames;
    private currentFrameDuration;
    private h264Helper;
    private hasLoggedScaling;
    private scalingCanvas;
    private scalingCtx;
    constructor(config: EncoderConfig);
    /**
     * Initialize the encoder with the given codec configuration
     */
    initialize(): Promise<void>;
    /**
     * Encode a single ImageBitmap frame
     */
    encodeFrame(bitmap: ImageBitmap, timestamp: number, duration: number, keyFrame?: boolean): Promise<EncodedFrameData>;
    /**
     * Handle encoded video frame output
     * CRITICAL: For H.264, WebCodecs provides the avcC box (SPS/PPS) via metadata.decoderConfig.description
     */
    private handleEncodedFrame;
    /**
     * Flush any remaining frames and close the encoder
     */
    close(): Promise<void>;
    resetForCleanGop(): Promise<void>;
    /**
     * Build avcC box from H.264 SPS/PPS data
     * Delegates to H264EncoderHelper for H.264-specific logic
     */
    buildAvcCBox(): Uint8Array | null;
}

/**
 * Frame Compositor - handles compositing tiled images onto video frames
 * Uses canvas 2D context for image composition
 */

interface CompositedImage extends TiledImage {
    xPx: number;
    yPx: number;
    widthPx: number;
    heightPx: number;
}
/**
 * Composites tiled images onto a video frame bitmap
 *
 * @param sourceFrame - The source VideoFrame or ImageBitmap to composite onto
 * @param images - Array of images to composite (sorted by z-index, lowest first)
 * @param videoWidth - Width of the video
 * @param videoHeight - Height of the video
 * @param filterCss - Optional CSS filter string to apply to the source frame (e.g. 'grayscale(100%)')
 * @param frameTimestampMs - Timestamp of the current frame in milliseconds
 * @param totalDurationMs - Total duration of the video in milliseconds
 * @param watermarkEnabled - Whether to draw the end-of-video branding watermark
 * @param videoRevealScale - Optional Explode/Implode reveal scale for the base frame
 * @param unlicensedWatermark - Whether to draw the unlicensed-mode text watermark
 * @param chromaKey - Optional green-screen config; keys out chromaKey.color on the base frame
 * @param chromaKeyBackground - Optional background image shown through the keyed regions
 * @returns A new ImageBitmap with composited images
 */
declare function compositeImagesOnFrame(sourceFrame: VideoFrame | ImageBitmap, images: CompositedImage[], videoWidth: number, videoHeight: number, filterCss?: string, frameTimestampMs?: number, totalDurationMs?: number, watermarkEnabled?: boolean, videoRevealScale?: number, unlicensedWatermark?: boolean, chromaKey?: ChromaKeyConfig, chromaKeyBackground?: ImageBitmap | null, crop?: CropConfig): Promise<ImageBitmap>;
/**
 * Creates an ImageBitmap from raw RGBA data
 *
 * @param rgbaData - Uint8Array containing RGBA pixel data
 * @param width - Width of the image
 * @param height - Height of the image
 * @returns ImageBitmap created from the RGBA data
 */
declare function createImageBitmapFromRGBA(rgbaData: Uint8Array, width: number, height: number): Promise<ImageBitmap>;
/**
 * Composite images onto a frame and return as encoded video data
 * This is a higher-level function that handles the full pipeline
 *
 * @param sourceFrameBitmap - The source frame as an ImageBitmap
 * @param images - Images to composite (sorted by z-index)
 * @param videoWidth - Video width
 * @param videoHeight - Video height
 * @param encoder - Optional VideoEncoder for re-encoding the frame
 * @returns Promise resolving to the composited frame as ImageBitmap
 */
declare function compositeAndEncodeFrame(sourceFrameBitmap: ImageBitmap, images: CompositedImage[], videoWidth: number, videoHeight: number, filterCss?: string): Promise<ImageBitmap>;
/**
 * Converts a composited ImageBitmap back to raw RGBA data
 * Useful for encoding or debugging
 *
 * @param bitmap - The ImageBitmap to convert
 * @returns Uint8Array of RGBA data
 */
declare function imageBitmapToRGBA(bitmap: ImageBitmap): Promise<Uint8Array>;

/**
 * shared helpers for drawing overlays with border, corner radius, and drop
 * shadow onto a 2D canvas. used by both the image overlay compositor
 * (frameCompositor) and the video overlay compositor (frameProcessor) so
 * playback preview and export render styling identically.
 */

type Canvas2D = OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;
interface OverlayStyleOptions {
    border?: OverlayBorder;
    shadow?: OverlayShadow;
}
/**
 * checks whether the given options request any visible styling. callers can
 * skip the styled path entirely when this returns false.
 */
declare function hasOverlayStyle(opts?: OverlayStyleOptions): boolean;
/**
 * draws an image into the rect [x, y, w, h] applying optional rounded corners,
 * a drop shadow, and a border. the overlay is treated as a rounded-rectangle
 * card: the shadow and border follow the rounded corners. caller is
 * responsible for setting globalAlpha / compositing before calling.
 */
declare function drawStyledOverlay(ctx: Canvas2D, bitmap: CanvasImageSource, x: number, y: number, w: number, h: number, opts?: OverlayStyleOptions): void;

/**
 * Frame Composition Service
 *
 * Consolidates the logic for compositing images onto video frames.
 * This service is shared by all frame processors (FrameProcessor, H264WebMFrameProcessor)
 * to eliminate redundant image composition code.
 *
 * Responsibilities:
 * - Convert TiledImage objects to CompositedImage pixel coordinates
 * - Handle boundary transition detection (entering/leaving composite regions)
 * - Track previous frame overlay state
 * - Composite images onto decoded frames
 *
 * This allows frame processors to focus on codec-specific logic while
 * delegating common composition tasks to this shared service.
 */

interface CompositionState {
    hadOverlaysOnPreviousFrame: boolean;
    isEnteringComposite: boolean;
    isLeavingComposite: boolean;
}
declare class FrameCompositionService {
    private hadOverlaysOnPreviousFrame;
    /**
     * Get the current composition state and detect boundary transitions
     */
    getCompositionState(hasOverlays: boolean): CompositionState;
    /**
     * Convert TiledImage objects to CompositedImage format with pixel coordinates
     */
    convertToCompositedImages(tiledImages: TiledImage[]): CompositedImage[];
    /**
     * Determine if frame should be encoded as keyframe based on composition boundaries
     */
    shouldForceKeyframe(frameIsKeyFrame: boolean, isEnteringComposite: boolean, isLeavingComposite: boolean, userForceKeyframe?: boolean): boolean;
    /**
     * Reset composition state (call when reusing service for new video)
     */
    reset(): void;
}

/** dimensions of a media asset */
interface AssetSize {
    width: number;
    height: number;
}
/** file asset types */
type FileAssetType = 'video' | 'audio' | 'image';
/** base interface for all imported file assets in the project */
interface FileAsset {
    guid: string;
    fileName: string;
    fileSize: number;
    type: FileAssetType;
    mimeType: string;
    size: AssetSize;
    file?: File;
    prompt?: string;
}
/** extends FileAsset for playable media (video, audio) */
interface PlayableFileAsset extends FileAsset {
    type: 'video' | 'audio';
    maxDurationMs: number;
    codec: string;
}
/** simplified track information stored on a video file asset */
interface FileAssetTrack {
    number: number;
    type: string;
    codec: string;
    codecPrivate?: Uint8Array;
    codecPrivate64?: string;
    codecState?: Uint8Array;
    codecState64?: string;
    name?: string;
    timescale?: number;
    width?: number;
    height?: number;
    displayWidth?: number;
    displayHeight?: number;
    frameRate?: number;
    bitrate?: number;
    rotation?: number;
    channels?: number;
    sampleRate?: number;
    audioBitrate?: number;
}
/** video-specific technical metadata not captured by other FileAsset fields */
interface VideoAssetDetails {
    timecodeScale?: number;
    codecPrivate?: Uint8Array;
    codecPrivate64?: string;
    frameRate?: number;
    displayWidth?: number;
    displayHeight?: number;
    rotation?: number;
    bitrate?: number;
    audioCodec?: string;
    audioCodecPrivate?: Uint8Array;
    audioCodecPrivate64?: string;
    audioCodecState?: Uint8Array;
    audioCodecState64?: string;
    audioChannels?: number;
    audioSampleRate?: number;
    audioBitrate?: number;
}
/** video file asset with tracks and technical details */
interface VideoFileAsset extends PlayableFileAsset {
    type: 'video';
    tracks: FileAssetTrack[];
    details: VideoAssetDetails;
}
/** audio file asset */
interface AudioFileAsset extends PlayableFileAsset {
    type: 'audio';
}
/** image file asset */
interface ImageFileAsset extends FileAsset {
    type: 'image';
}
/** union of all file asset types */
type AnyFileAsset = VideoFileAsset | AudioFileAsset | ImageFileAsset;

/** base interface shared by all timeline media items */
interface MediaItemBase {
    guid: string;
    startTimeMs: number;
    durationMs: number;
    zIndex: number;
}
/** base for media items backed by a file asset */
interface FileBackedMediaItem extends MediaItemBase {
    fileAssetGuid: string;
}
/** video item on the timeline */
interface VideoMediaItem extends FileBackedMediaItem {
    type: 'video';
    trimStartMs: number;
    maxDurationMs: number;
    speed: number;
    groupId?: string;
    videoAudioVolume?: number;
    filters?: VideoFilterType[];
    items?: VideoChildItem[];
    isReversed?: boolean;
    overlayX?: number;
    overlayY?: number;
    overlayWidth?: number;
    overlayHeight?: number;
    overlayRotation?: number;
    isOverlayFullscreen?: boolean;
    preOverlayFullscreenX?: number;
    preOverlayFullscreenY?: number;
    preOverlayFullscreenWidth?: number;
    preOverlayFullscreenHeight?: number;
    overlayBorder?: OverlayBorder;
    overlayShadow?: OverlayShadow;
    chromaKey?: ChromaKeyConfig;
    crop?: CropConfig;
}
/** audio item on the timeline */
interface AudioMediaItem extends FileBackedMediaItem {
    type: 'audio';
    trimStartMs: number;
    maxDurationMs: number;
    volume: number;
    amplitude?: number;
    isVideoAudio?: boolean;
    speed?: number;
    items?: BleepChildItem[];
}
/** image/overlay item on the timeline */
interface ImageMediaItem extends FileBackedMediaItem {
    type: 'image';
    x: number;
    y: number;
    width: number;
    height: number;
    rotation?: number;
    effectType?: 'image' | 'text' | 'emoji' | 'sticker' | 'blur';
    blurShape?: BlurShape;
    blurIntensity?: number;
    morphShape?: MorphShape;
    fadeInDurationMs?: number;
    fadeOutDurationMs?: number;
    startTransitionType?: TransitionType;
    endTransitionType?: TransitionType;
    textEffectConfig?: TextEffectConfig;
    isFullscreen?: boolean;
    preFullscreenX?: number;
    preFullscreenY?: number;
    preFullscreenWidth?: number;
    preFullscreenHeight?: number;
    blinkIntervalMs?: number;
    border?: OverlayBorder;
    shadow?: OverlayShadow;
}
/** title card item on the timeline (no file asset) */
interface TitleMediaItem extends MediaItemBase {
    type: 'title';
    titleConfig: TitleConfig;
    items?: VideoChildItem[];
    isFreezeFrame?: boolean;
}
/** union of all media item types in the project timeline */
type MediaItem = VideoMediaItem | AudioMediaItem | ImageMediaItem | TitleMediaItem;
/** transition effect nested on a video item */
interface TransitionChildItem {
    guid: string;
    type: 'transition';
    transitionType: TransitionType;
    startTimeMs: number;
    durationMs: number;
    zIndex: number;
}
/** frame overlay nested on a video item */
interface FrameChildItem {
    guid: string;
    type: 'frame';
    frameId: string;
    startTimeMs: number;
    durationMs: number;
    zIndex: number;
}
/** attached audio nested on a video item (runtime only, not persisted) */
interface AudioChildItem {
    guid: string;
    type: 'audio';
    fileName: string;
    fileSize: number;
    startTimeMs: number;
    durationMs: number;
    trimStartMs: number;
    maxDurationMs?: number;
    volume?: number;
    amplitude?: number;
    mimeType?: string;
    zIndex: number;
    file?: File;
}
/** kind of bleep — silent removes audio, tone replaces with a high-pitched censor tone */
type BleepKind = 'silent' | 'tone';
/** a bleep applied over a parent video or audio item's audio channel */
interface BleepChildItem {
    guid: string;
    type: 'bleep';
    bleepKind: BleepKind;
    /** offset from the parent item's startTimeMs, in milliseconds */
    startTimeMs: number;
    durationMs: number;
    zIndex: number;
}
/** union of all child item types on a video media item */
type VideoChildItem = TransitionChildItem | FrameChildItem | AudioChildItem | BleepChildItem;

/**
 * configuration stored on a title media item
 */
interface TitleConfig {
    text: string;
    font: string;
    fontSize: number;
    backgroundColor: string;
    backgroundImageFile?: File;
    backgroundImageFileName?: string;
    textColor: string;
    animation: TitleAnimationType;
    textAlign: TitleTextAlign;
    bold: boolean;
    italic: boolean;
    strikethrough: boolean;
    shadowEnabled: boolean;
    shadowOffset: number;
    shadowColor: string;
}
/**
 * transition types for video effects
 */
type TransitionType = 'FadeIn' | 'FadeOut' | 'WipeDownIn' | 'WipeDownOut' | 'WipeUpIn' | 'WipeUpOut' | 'WipeLeftIn' | 'WipeLeftOut' | 'WipeRightIn' | 'WipeRightOut' | 'ExplodeIn' | 'ImplodeOut';
/**
 * returns true if the transition is a "start" transition (applied at segment beginning)
 */
declare function isStartTransition(type: TransitionType): boolean;
/**
 * returns true if the transition is an "end" transition (applied at segment end)
 */
declare function isEndTransition(type: TransitionType): boolean;
/**
 * primary colors available for the Tint filter
 */
type TintColor = 'Red' | 'Blue' | 'Green';
/**
 * video filter types that can be applied to a video strip.
 * tint filters use the format `Tint${TintColor}-${saturation}` e.g. `TintRed-60`
 */
type VideoFilterType = 'BlackAndWhite' | 'Sepia' | 'Blur' | `Blur-${string}` | 'Brightness' | 'Contrast' | 'Saturate' | 'Invert' | 'HueRotate' | 'Vintage' | 'CoolTone' | 'WarmTone' | 'HighContrastBW' | 'Dreamy' | `Tint${TintColor}-${string}`;
/**
 * persisted project data structure
 */
interface ProjectData {
    projectName: string;
    assets: AnyFileAsset[];
    media: MediaItem[];
    /** relative path to the project thumbnail image, e.g. "thumbnail.png" */
    thumbnail?: string;
}
/**
 * returns true if the media type has a fixed source duration that limits how far it can be resized.
 * video and audio items are backed by source files with finite length; all other types (image,
 * title) have no underlying source constraint and can be freely resized to any duration.
 */
declare function hasSourceLengthConstraint(type: MediaItem['type']): boolean;

/**
 * Frame Processing Progress Callback
 * Reports progress during frame transcoding or composition operations
 */
type ProgressCallback$1 = (progress: FrameProcessingProgress) => void;
/**
 * Progress information reported during frame processing
 */
interface FrameProcessingProgress {
    /** Percentage complete (0-100) */
    percentage: number;
    /** Current frame index being processed */
    frameProcessed: number;
    /** Total frames to process */
    totalFrames: number;
    /** Time elapsed since start in milliseconds */
    elapsedTimeMs: number;
    /** Estimated time remaining in milliseconds */
    estimatedTimeRemainingMs: number;
    /** Start time of the operation (Date.now() value) */
    startTimeMs: number;
    /** Current time (Date.now() value) */
    currentTimeMs: number;
}
/**
 * Configuration for initializing a FrameProcessor
 */
interface FrameProcessorConfig {
    videoCodec: string;
    videoWidth: number;
    videoHeight: number;
    sourceWidth?: number;
    sourceHeight?: number;
    sourceRotation?: number;
    frameRate?: number;
    bitrate?: number;
    quality?: EncoderLatencyMode;
    needsSnapToKeyFrame?: boolean;
    videoCodecPrivate?: Uint8Array;
    demuxer?: IVideoDemuxer;
    targetCodec?: string;
}
/**
 * Options for frame processing operations
 */
interface FrameProcessingOptions {
    mediaItems: MediaItem[];
    videoDuration: number;
    videoWidth: number;
    videoHeight: number;
    getFileForItem: (item: MediaItem) => File | undefined;
    onProgress?: ProgressCallback$1;
    watermarkEnabled?: boolean;
    /**
     * When true, draws a permanent text watermark
     * ("Created with an unlicensed version of Videolab") across the bottom of
     * every transcoded frame. Set by the export pipeline when the library is
     * running without a valid license token.
     */
    unlicensedWatermark?: boolean;
}
/**
 * Result from processFrames() containing encoded frames and normalization metadata
 */
interface ProcessFramesResult {
    /** encoded video frames (timestamps normalized to start at 0ms) */
    frames: EncodedFrame$1[];
    /** the timestamp offset that was subtracted during normalization (original timeline position of first keyframe) */
    timestampOffset: number;
}

/**
 * Frame Processor - Orchestrates frame decoding, image composition, and re-encoding
 *
 * Workflow:
 * 1. Decode encoded frame to ImageBitmap using DecoderService
 * 2. Check if frame has overlapping tiled images
 * 3. If yes: composite images onto the bitmap
 * 4. Re-encode the (possibly composited) frame
 * 5. Return encoded frame for muxing
 */

declare class FrameProcessor {
    private decoderService;
    private encoder;
    private config;
    private tiledImages;
    private mediaItems;
    private transitionItems;
    private activeImageIndex;
    private compositionService;
    private webCodecsCodec;
    private encoderCodec;
    isTranscoding: boolean;
    private progressCallback?;
    private processingStartTimeMs;
    private h264Processor;
    private h265Processor;
    private vp8vp9Processor;
    private codecHandler;
    private timestampOffset;
    private explicitTranscodeTimestampOffset;
    private currentSegmentGuid;
    private currentFilterCss;
    private currentChromaKey;
    private chromaKeyBackground;
    private currentCrop;
    private totalDurationMs;
    private watermarkEnabled;
    private unlicensedWatermark;
    private isReversed;
    private reversedBitmaps;
    abortSignal: AbortSignal | null;
    private videoOverlayProvider;
    constructor(config: FrameProcessorConfig);
    private checkAborted;
    private rotateBitmap;
    /**
     * Get default codec capabilities when demuxer is not available
     */
    private getDefaultCodecCapabilities;
    /**
     * Get the codec being used for encoding
     */
    getEncoderCodec(): string;
    /**
     * set the current video segment GUID for filtering transitions/frames
     * transitions/frames use groupId to track their parent video
     */
    setCurrentSegmentGuid(guid: string): void;
    setCurrentFilterCss(filterCss: string): void;
    setCurrentChromaKey(config: ChromaKeyConfig | undefined): Promise<void>;
    setCurrentCrop(config: CropConfig | undefined): void;
    private cropAppliesAt;
    private chromaKeyAppliesAt;
    setReversed(value: boolean): void;
    setVideoOverlayProvider(provider: VideoOverlayProvider | null): void;
    private videoOverlayEndTimestamps;
    setVideoOverlayEndTimestamps(timestamps: number[]): void;
    private isFirstFrameAfterVideoOverlayEnd;
    private encodeReversedBitmaps;
    private finalizeProcessedFrames;
    setTimestampOffset(offset: number): void;
    resetEncoderForCleanGop(): Promise<void>;
    setExplicitTranscodeTimestampOffset(offset: number | null): void;
    /**
     * Get the avcC box data for H.264 encoding (if available)
     * Returns null if encoder is not H.264 or avcC hasn't been generated yet
     */
    getAvcCBox(): Uint8Array | null;
    /**
     * Initialize the frame processor with media items
     */
    initialize(options: FrameProcessingOptions): Promise<void>;
    /**
     * Process a single frame: decode, composite images if needed, re-encode
     */
    processFrame(frame: VideoFrame$1, forceKeyframe?: boolean): Promise<EncodedFrameData>;
    private compositeVideoOverlays;
    /**
     * Process multiple frames
     * @param forceReencoding - if true, forces re-encoding and keyframe insertion even when codec is the same
     */
    processFrames(frames: VideoFrame$1[], forceReencoding?: boolean): Promise<ProcessFramesResult>;
    /**
     * Remove images that have expired (current frame time has passed their end time)
     */
    private prunExpiredImages;
    getSegmentRevealScale(frameTimestampMs: number): number | undefined;
    /**
     * Get all images that overlap with a specific frame timestamp
     * CRITICAL: For H.264, frames may be processed out of temporal order (decode order),
     * so we MUST check ALL images, not just from activeImageIndex onwards
     */
    private getOverlappingImages;
    /**
     * Check if there are any overlays that will actually be composited onto frames
     */
    hasActiveOverlays(): boolean;
    private loadFrameChildItems;
    /**
     * reinitialize decoder with new source codec configuration
     * used when processing multiple segments from different source files
     * keeps the encoder unchanged to maintain consistent avcC across segments
     */
    reinitializeDecoder(sourceCodec: string, sourceCodecPrivate: Uint8Array | undefined, sourceDemuxer: IVideoDemuxer): Promise<void>;
    processBlackFrame(timestampMs: number, durationMs: number, forceKeyframe?: boolean): Promise<EncodedFrameData>;
    processTitleFrame(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, timestampMs: number, durationMs: number, forceKeyframe?: boolean): Promise<EncodedFrameData>;
    /**
     * Close the processor and free resources
     */
    close(): Promise<void>;
}

/**
 * Frame Processing Utility Functions
 * Shared helper functions for frame encoding, decoding, and processing
 */

/**
 * Converts MediaItem objects with image files to TiledImage data
 * Scales image coordinates from UI video dimensions to output video dimensions
 * @param getFileForItem - resolver that returns the File for an image media item's asset
 */
declare function mediaItemsToTiledImages(mediaItems: MediaItem[], videoDuration: number, videoWidth: number, videoHeight: number, getFileForItem: (item: MediaItem) => File | undefined): Promise<TiledImage[]>;

/**
 * Overlay Utility Functions
 * Shared functions for determining which overlays (images, frames, transitions) are active at a given time
 */

/**
 * Get all overlays (images, frames, transitions) that are active at the given timestamp
 * @param mediaItems All media items from the project
 * @param timestampMs The timestamp to check (in milliseconds)
 * @returns Array of media items that are active at the timestamp
 */
declare function getOverlaysAtTime(mediaItems: MediaItem[], timestampMs: number): MediaItem[];
/**
 * Check if any overlays exist in the media items (regardless of time)
 * @param mediaItems All media items from the project
 * @returns True if there are any overlay items, false otherwise
 */
declare function hasAnyOverlays(mediaItems: MediaItem[]): boolean;

/**
 * renders a host-supplied watermark image onto a canvas.
 *
 * The library does NOT bundle any watermark artwork. Hosts must implement
 * `AssetResolver.resolveWatermarkImage()` and return either a URL string or a
 * Blob containing the image bytes. The first successfully decoded result is
 * cached for the lifetime of the process.
 */
interface WatermarkOptions {
    /** overall opacity (0-1), default 0.5 */
    opacity?: number;
    /** pixels from right edge, default 8 */
    paddingRight?: number;
    /** pixels from bottom edge, default 3 */
    paddingBottom?: number;
    /** watermark target height as a fraction of video height, default 0.055 */
    heightFraction?: number;
}
/**
 * Draw the host-supplied watermark at the bottom-right of the canvas.
 * Scales the watermark relative to video height.
 */
declare function drawWatermark(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, videoWidth: number, videoHeight: number, options?: WatermarkOptions): Promise<void>;
/** Clear the cached watermark bitmap. Useful when host swaps the watermark. */
declare function resetWatermarkCache(): void;

interface GifDecodeResult {
    frames: GifFrameData[];
    totalDurationMs: number;
}
declare function decodeGifFrames(file: File): Promise<GifDecodeResult>;
declare function resolveGifFrameIndex(elapsedMs: number, gifFrames: GifFrameData[], gifTotalDurationMs: number): number;

/**
 * Rasterizes a `TextEffectConfig` into a transparent PNG.
 *
 * Positioned text overlays are plain image overlays under the hood: unlike
 * fullscreen title cards (rendered live by `TitleCardRenderer`), the library
 * does not draw positioned text into video frames directly. Hosts render
 * text to an image once via this function, then add it like any other image
 * overlay (`ImageMediaItem` with `effectType: 'text'`), which already
 * supports position, size, and rotation.
 *
 * Uses `OffscreenCanvas` so it works in both window and worker contexts, and
 * honors the host's `FontResolver` (see `configureVideolab`), if configured.
 */

interface RenderedTextImage {
    /** transparent PNG containing the rasterized text */
    blob: Blob;
    /** pixel width of the rendered image */
    width: number;
    /** pixel height of the rendered image */
    height: number;
}
declare function renderTextEffectToImage(config: TextEffectConfig): Promise<RenderedTextImage>;

/**
 * Converts an ImageBitmap from a DecodedVideoFrame to a data URL
 * This utility is shared between components that need to display frame thumbnails
 *
 * @param bitmap - The ImageBitmap to convert (can be null for codecs like H.264 where thumbnails aren't pre-decoded)
 * @param scale - Optional scale factor (0.0 to 1.0) to downsample the output canvas.
 *                For example, 0.5 will produce a 50% resolution image.
 *                Defaults to 1.0 (full resolution).
 */
declare function bitmapToDataUrl(bitmap: ImageBitmap | null, scale?: number): string;
/**
 * Converts a DecodedVideoFrame to a data URL image
 *
 * @param frame - The decoded video frame to convert
 * @param scale - Optional scale factor (0.0 to 1.0) to downsample the output canvas.
 *                Defaults to 1.0 (full resolution).
 */
declare function decodedFrameToDataUrl(frame: DecodedVideoFrame, scale?: number): string;
/**
 * Creates a loading placeholder image matching video dimensions
 */
declare function createLoadingPlaceholder(width: number, height: number): string;

/**
 * Audio decoder types for WebCodecs AudioDecoder API
 * Reference: https://www.w3.org/TR/webcodecs/#audiodecoder
 */
/**
 * Configuration for audio decoder
 */
interface AudioDecoderConfig {
    codec: string;
    sampleRate: number;
    numberOfChannels: number;
    description?: Uint8Array;
}
/**
 * Decoded audio sample with timestamp
 */
interface DecodedAudioSample {
    timestamp: number;
    audioData: AudioData;
}

/**
 * AudioDecoder - Decodes audio frames using WebCodecs AudioDecoder API
 * Reference: https://www.w3.org/TR/webcodecs/#audiodecoder
 *
 * Supports common audio codecs: AAC, Opus, MP3, Vorbis
 *
 * ## Streaming reuse
 *
 * A single `AudioDecoderService` instance reuses one underlying WebCodecs
 * `AudioDecoder` for its full lifetime: `initialize()` configures the decoder
 * once, every `decodeChunks()` call submits chunks and `flush()`es to retrieve
 * buffered output (required because AAC and Opus internally buffer ~1-2
 * frames), and only `close()` tears the decoder down. Hosts implementing
 * realtime PCM streaming should keep one service per source for the full
 * playback session instead of constructing + closing per window: configure /
 * tear-down is the slowest step in the per-window budget.
 */

/**
 * Audio decoder service using WebCodecs AudioDecoder
 */
declare class AudioDecoderService {
    private decoder;
    private config;
    private decodedSamples;
    private isConfigured;
    constructor(config: AudioDecoderConfig);
    /**
     * Initialize the audio decoder
     */
    initialize(): Promise<void>;
    /**
     * Decode a single audio chunk
     */
    decodeChunk(data: Uint8Array, timestamp: number, // in microseconds
    duration: number, // in microseconds
    isKey?: boolean): Promise<AudioData>;
    /**
     * Decode multiple audio chunks (batch decode)
     * Returns array of decoded audio data in order
     */
    decodeChunks(chunks: Array<{
        data: Uint8Array;
        timestamp: number;
        duration: number;
        isKey?: boolean;
    }>): Promise<DecodedAudioSample[]>;
    /**
     * Close the decoder and free resources
     */
    close(): Promise<void>;
}

/**
 * Built-in audio z-index (always on top of dropped audio)
 */
declare const MAX_CONTENT_ZINDEX = 9999;
/**
 * Maximum z-index for dropped audio tracks
 */
declare const MAX_DROPPED_AUDIO_ZINDEX = 999;
/**
 * Delimiter used in timeline item IDs to indicate split pieces.
 * Example: "original-id-split-1234567890"
 */
declare const SPLIT_ID = "-split-";
/**
 * Maximum volume percentage used by the audio mixer.
 */
declare const MAX_VOLUME = 300;
/**
 * Base interface for all timeline items (images, audio, video segments).
 *
 * These are the export-pipeline input shapes; they intentionally exclude any
 * editor/UI state (selection, drag, undo, etc.).
 */
interface TimelineItem {
    id: string;
    fileName: string;
    startTimeMs: number;
    durationMs: number;
    zIndex?: number;
    /** maximum duration of the underlying source (for audio/video clamping) */
    maxDurationMs?: number;
    /** offset into the source file where playback begins (ms). 0 for non-split items. */
    trimStartMs: number;
    /** playback speed multiplier (0.25–4.0). */
    speed?: number;
}
/**
 * Image overlay on the timeline.
 */
interface TimelineImageMedia extends TimelineItem {
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    blurShape?: 'rectangle' | 'ellipse';
    blurIntensity?: number;
}
/**
 * Audio track on the timeline.
 */
interface TimelineAudioMedia extends TimelineItem {
    volume?: number;
    amplitude?: number;
    audioFile?: File;
    isVideoAudio?: boolean;
    isReversed?: boolean;
    bleeps?: BleepChildItem[];
}
/**
 * Video strip on the timeline.
 */
interface TimelineVideoMedia extends TimelineItem {
    width?: number;
    height?: number;
    videoMediaGuid?: string;
    isTitle?: boolean;
}

/**
 * Audio processing types for mixing, volume control, and encoding
 * Follows WebCodecs AudioEncoder/AudioDecoder API patterns
 */

/**
 * Configuration for audio processor
 */
interface AudioProcessorConfig {
    demuxer?: IVideoDemuxer;
    sourceAudioCodec?: string;
    sourceAudioCodecPrivate?: Uint8Array;
    sourceAudioSampleRate?: number;
    sourceAudioChannels?: number;
    outputSampleRate?: number;
    outputChannels?: number;
    outputCodec?: string;
    outputBitrate?: number;
}
/**
 * Options for audio processing
 */
interface AudioProcessingOptions {
    mediaItems: MediaItem[];
    droppedAudio: TimelineAudioMedia[];
    videoDurationMs: number;
    maxDurationMs: number;
    onProgress?: AudioProgressCallback;
    sourceAudioVolume?: number;
    muteSourceAudio?: boolean;
    /**
     * when false, disables the "audio is unmodified, skip processing" passthrough
     * shortcut. callers should set this to false when the video is being
     * transcoded (i.e. not passthrough), because the exporter only mux-copies
     * source audio frames when both audio and video are in passthrough mode.
     * defaults to true (passthrough allowed when audio itself is unmodified).
     */
    videoPassthrough?: boolean;
    /**
     * when false, disables the audio passthrough shortcut even if the audio is
     * otherwise unmodified. callers should set this to false when the source
     * audio codec is incompatible with the target output container (e.g. Vorbis
     * audio from an MKV being muxed into an MP4 output). defaults to true.
     */
    audioPassthroughAllowed?: boolean;
}
interface ProcessedAudioChunk {
    data: Uint8Array;
    timestamp: number;
    duration: number;
    type: 'key' | 'delta';
}
/**
 * Audio processing progress information
 */
interface AudioProcessingProgress {
    percentage: number;
    samplesProcessed: number;
    totalSamples: number;
    elapsedTimeMs: number;
    estimatedTimeRemainingMs: number;
}
/**
 * Progress callback for audio processing
 */
interface AudioProgressCallback {
    (progress: AudioProcessingProgress): void;
}

/**
 * Audio encoder types for WebCodecs AudioEncoder API
 * Reference: https://www.w3.org/TR/webcodecs/#audioencoder
 */
/**
 * Configuration for audio encoder
 */
interface AudioEncoderConfig {
    codec: string;
    sampleRate: number;
    numberOfChannels: number;
    bitrate?: number;
}

/**
 * AudioEncoder - Encodes audio using WebCodecs AudioEncoder API
 * Reference: https://www.w3.org/TR/webcodecs/#audioencoder
 *
 * Supports output codecs: Opus (preferred for WebM), AAC (for MP4)
 */

/**
 * Audio encoder service using WebCodecs AudioEncoder
 */
declare class AudioEncoderService {
    private encoder;
    private config;
    private encodedChunks;
    private isConfigured;
    private codecDescription;
    constructor(config: AudioEncoderConfig);
    /**
     * Initialize the audio encoder
     */
    initialize(): Promise<void>;
    /**
     * Encode a single audio data chunk without flushing.
     * Call flushAndCollect() after all chunks are submitted.
     */
    encodeAudioChunk(audioData: AudioData): void;
    /**
     * Flush the encoder and return all encoded chunks accumulated since last clear.
     */
    flushAndCollect(): Promise<ProcessedAudioChunk[]>;
    /**
     * Encode a single audio data chunk (with flush — for backward compatibility)
     */
    encodeAudioData(audioData: AudioData): Promise<ProcessedAudioChunk[]>;
    /**
     * Encode multiple audio data chunks
     */
    encodeAudioDataBatch(audioDataList: AudioData[]): Promise<ProcessedAudioChunk[]>;
    /**
     * Get codec-specific description data (e.g., OpusHead for Opus, AudioSpecificConfig for AAC)
     * Returns null if not available yet
     */
    getCodecDescription(): Uint8Array | null;
    /**
     * Get all encoded chunks
     */
    getEncodedChunks(): ProcessedAudioChunk[];
    /**
     * Clear encoded chunks buffer
     */
    clearEncodedChunks(): void;
    /**
     * Close the encoder and free resources
     */
    close(): Promise<void>;
}

/**
 * Audio mixer types for mixing multiple audio tracks
 */
/**
 * a bleep applied over an audio track segment (silent or high-pitched tone).
 * startTimeMs is parent-relative (offset from track's startTimeMs on the timeline).
 */
interface AudioBleep {
    guid: string;
    bleepKind: 'silent' | 'tone';
    startTimeMs: number;
    durationMs: number;
}
/**
 * Audio track segment to be mixed
 */
interface AudioTrackSegment {
    id: string;
    startTimeMs: number;
    trimStartMs: number;
    durationMs: number;
    volume: number;
    zIndex: number;
    speed?: number;
    isReversed?: boolean;
    audioData?: AudioData;
    rawBuffers?: {
        sampleRate: number;
        channels: Float32Array[];
    };
    bleeps?: AudioBleep[];
}
/**
 * Configuration for audio mixer
 */
interface AudioMixerConfig {
    outputSampleRate: number;
    outputChannelCount: number;
    totalDurationMs: number;
}

/**
 * AudioMixer - Mixes multiple audio tracks with volume control and timing
 * Supports overlapping audio tracks with z-index ordering (lower rendered first, higher on top)
 *
 * WebCodecs AudioData uses planar format: each channel has its own Float32Array
 * Reference: https://www.w3.org/TR/webcodecs/#audiodata
 *
 * ## Channel layout handling
 *
 * When a track's source channel count differs from `config.outputChannelCount`,
 * the mixer folds the source planes using the W3C Web Audio standard ITU-R
 * BS.775 coefficients (the same matrix Chrome applies on a plain
 * `AudioContext` / `AudioBufferSourceNode` graph). See `./channelDownmix.ts`
 * for the per-layout coefficients.
 *
 *   - 1 -> N : mono replicated to every output plane
 *   - 2 -> 1 : `0.5 * (L + R)`
 *   - 4 -> 2 : `out.L = 0.5*(L+SL); out.R = 0.5*(R+SR)`
 *   - 6 -> 2 : `out.L = L + sqrt(0.5)*(C+SL); out.R = R + sqrt(0.5)*(C+SR)` (LFE excluded)
 *   - 8 -> 2 : extends the 5.1 fold with `+ 0.5*BL` / `+ 0.5*BR`           (LFE excluded)
 *   - source.ch === output.ch : pass-through (no copy)
 */

/**
 * Audio mixer for combining multiple audio tracks
 */
declare class AudioMixer {
    private config;
    private tracks;
    constructor(config: AudioMixerConfig);
    /**
     * Add an audio track segment to be mixed
     */
    addTrack(track: AudioTrackSegment): void;
    /**
     * Add multiple audio tracks from DroppedAudio timeline items
     * CRITICAL: droppedAudio[].id must match the keys in audioDataMap (typically mediaItems[].guid)
     */
    addTracksFromTimeline(droppedAudio: TimelineAudioMedia[], audioDataMap: Map<string, AudioData>): void;
    /**
     * Mix all tracks into a single output audio buffer
     * Returns array of AudioData chunks suitable for encoding
     */
    mix(): Promise<AudioData[]>;
    private mixSegment;
    private interleavePlanarBuffers;
    /**
     * Clear all tracks
     */
    clear(): void;
}

/**
 * AudioProcessor - Orchestrates audio decoding, mixing, and encoding
 * Handles source video audio track and additional audio files from timeline
 *
 * Audio Processing Flow:
 * 1. Extracts/decodes source video audio track (if present and volume > 0)
 * 2. Loads and decodes additional audio files from timeline (mediaItems)
 * 3. Mixes all audio tracks with proper positioning:
 *    - startTimeMs: When audio starts playing in the output
 *    - durationMs: How long audio plays (may be shorter than file duration)
 *    - volume: 0-100, scales amplitude of audio samples
 *    - zIndex: Lower values rendered first, higher values on top (additive mixing)
 * 4. Encodes mixed audio for output
 *
 * CRITICAL DATA STRUCTURE REQUIREMENTS:
 * - mediaItems[]: Array of MediaItem with type='audio', file, guid, mimeType
 * - droppedAudio[]: Array of DroppedAudio with id, startTimeMs, durationMs, volume, zIndex
 * - droppedAudio[].id MUST EQUAL mediaItems[].guid for audio data lookup to work!
 *
 * Passthrough Mode:
 * - Enabled when: source audio exists, no timeline audio, volume=100%, startTime=0
 * - Skips decoding/mixing/encoding, copies original audio frames directly
 * - Significantly faster but only for unmodified source audio
 *
 * Example Usage:
 * ```typescript
 * const processor = new AudioProcessor({
 *   demuxer,
 *   sourceAudioCodec: 'mp4a.40.2',
 *   outputCodec: 'opus',
 *   outputSampleRate: 48000,
 *   outputChannels: 2,
 * });
 *
 * const mediaItems = [{
 *   guid: 'audio-123',  // IMPORTANT: This ID is used as the key
 *   fileName: 'bgmusic.mp3',
 *   type: 'audio',
 *   file: audioFile,
 * }];
 *
 * const droppedAudio = [{
 *   id: 'audio-123',  // MUST MATCH mediaItems[].guid!
 *   fileName: 'bgmusic.mp3',
 *   startTimeMs: 1000,  // Start at 1 second
 *   durationMs: 5000,   // Play for 5 seconds
 *   volume: 75,         // 75% volume
 *   zIndex: 1,          // On top of other audio
 * }];
 *
 * const chunks = await processor.processAudio({
 *   mediaItems,
 *   droppedAudio,
 *   videoDurationMs: 10000,
 *   maxDurationMs: 10000,
 * });
 * ```
 */

/**
 * Raw decoded audio buffers returned by some `loadAudioFile` paths instead of
 * a WebCodecs `AudioData` (e.g. when decoding via Web Audio API for M4A/AAC,
 * or after manual WAV/Opus parsing). Discriminate at runtime on the shape:
 * presence of a `channelBuffers` Float32Array[] (a real WebCodecs `AudioData`
 * has no such field). Avoid relying on the `isRawBuffers` flag alone because
 * underscore-prefixed property names used to get mangled by minifiers; the
 * `channelBuffers` field is the safe runtime discriminator.
 */
interface RawAudioBuffers {
    isRawBuffers: true;
    channelBuffers: Float32Array[];
    sampleRate: number;
    numberOfChannels: number;
    numberOfFrames: number;
}
/**
 * Return type of {@link AudioProcessor.loadAudioFile}. Either a WebCodecs
 * `AudioData` (with `copyTo` for plane extraction) or a {@link RawAudioBuffers}
 * shape with channel buffers already extracted.
 */
type LoadedAudio = AudioData | RawAudioBuffers;
/**
 * Main audio processor service
 */
declare class AudioProcessor {
    private config;
    private decoder;
    private encoder;
    private mixer;
    private hasSourceAudio;
    private isPassthrough;
    private actualOutputCodec;
    private actualOutputSampleRate;
    private actualOutputChannels;
    constructor(config: AudioProcessorConfig);
    /**
     * Check if the last processAudio call used passthrough mode
     */
    isPassthroughMode(): boolean;
    /**
     * Get source audio codec info (for passthrough mode)
     */
    getSourceCodecInfo(): {
        codec: string;
        codecPrivate?: Uint8Array;
        sampleRate: number;
        channels: number;
    } | null;
    /**
     * Get output codec information (for muxer configuration)
     */
    getOutputCodecInfo(): {
        codec: string;
        sampleRate: number;
        channels: number;
    } | null;
    /**
     * Detect ACTUAL sample rate by decoding the audio file
     * This is the only reliable way to get the true output sample rate for all formats
     * (WebCodecs decoders may resample, so file metadata is not reliable)
     *
     * Format-specific behavior:
     * - WAV: Reads header directly (fast, no decoding needed)
     *   Common rates: 44.1kHz, 48kHz, 96kHz, 192kHz (hi-res)
     *   Best for: Lossless audio, maximum quality
     *
     * - MP3: Must decode to detect output rate (WebCodecs may resample)
     *   File metadata: 44.1kHz, 48kHz, 32kHz, etc.
     *   Decoder output: May differ (e.g., 44.1kHz file → 48kHz output)
     *   Best for: Universal compatibility, legacy files
     *
     * - M4A/AAC: Must decode to detect output rate
     *   Common rates: 44.1kHz, 48kHz
     *   Decoder behavior similar to MP3
     *   Best for: High quality with good compression
     *
     * - Opus (.opus, .ogg, .webm): Must decode to detect output rate
     *   Native rate: 48kHz (Opus always outputs at 48kHz)
     *   Input rates: Can decode from 8, 12, 16, 24, 48 kHz
     *   Best for: Voice, streaming, WebRTC, low latency
     *   Note: Excellent quality at low bitrates (better than MP3/AAC for voice)
     *
     * Best practice: Use highest detected sample rate as output rate
     * - Upsample lower-rate audio (no quality loss)
     * - Never downsample (loses quality)
     */
    static detectActualSampleRate(file: File): Promise<{
        sampleRate: number;
        channels: number;
    }>;
    /**
     * @deprecated Use detectActualSampleRate() instead - it decodes to get actual output rate
     * Detect sample rate from an audio file without fully decoding it
     * Only reads file header/first frame for efficiency
     */
    static detectAudioSampleRate(file: File): Promise<number>;
    /**
     * Initialize audio processor
     */
    initialize(options: AudioProcessingOptions): Promise<void>;
    /**
     * Process all audio: extract source audio, load timeline audio, mix, encode
     */
    processAudio(options: AudioProcessingOptions): Promise<ProcessedAudioChunk[]>;
    private extractAudioSpecificConfig;
    /**
     * OBSOLETE: This method is no longer used - video audio is now always extracted to WAV
     * and loaded via processTimelineAudio like any other audio file
     * Keeping for reference in case we need to revert
     */
    private processTimelineAudio;
    /**
     * Load and decode an audio file using WebCodecs AudioDecoder or manual parsing
     * Supports: MP3, M4A, AAC, WAV, Opus
     * Uses MIME type when available, falls back to file extension
     *
     * Optional `trimWindow` lets format-specific loaders skip loading/decoding
     * parts of the file outside the trim region. Currently only WAV honors it
     * (uncompressed PCM is trivial to byte-range slice); other formats ignore
     * the hint and load the entire file as before.
     */
    loadAudioFile(file: File, mimeType?: string, trimWindow?: {
        trimStartMs: number;
        durationMs: number;
    }): Promise<LoadedAudio>;
    /**
     * Load and decode MP3 file using WebCodecs AudioDecoder
     * Feeds entire MP3 file to decoder (let decoder handle frame parsing)
     */
    private loadMP3File;
    /**
     * Load and decode M4A/AAC file using Web Audio API
     * M4A files are MP4 containers - WebCodecs can't handle them directly
     * Web Audio API has built-in MP4 container parsing
     */
    private loadAACFile;
    /**
     * Load and parse WAV file manually (no WebCodecs, no Web Audio API)
     * Pure PCM extraction from WAV container
     */
    private loadWAVFile;
    /**
     * Ranged WAV loader: parses just the WAV header from the start of the file,
     * then reads only the byte range that covers
     * `[trimStartMs, trimStartMs + durationMs]` of the audio data chunk.
     *
     * The returned pseudo-AudioData carries `sourceStartOffsetMs` so the mixer
     * can subtract it from `segment.trimStartMs` when computing the offset into
     * the buffer (the buffer now starts at the trim point, not at t=0).
     *
     * Falls back to the non-ranged path on any parse problem.
     */
    private loadWAVFileRanged;
    /**
     * Load and decode Opus file using WebCodecs AudioDecoder
     * Opus is optimized for voice and music streaming with excellent quality at low bitrates
     * Native sample rate: 48kHz (Opus always outputs at 48kHz)
     */
    private loadOpusFile;
    /**
     * Get codec description for muxer (e.g., OpusHead, AudioSpecificConfig)
     */
    getCodecDescription(): Uint8Array | null;
    /**
     * Get actual output codec used (after any fallback from AAC to Opus)
     */
    getActualOutputCodec(): "opus" | "aac" | null;
    /**
     * Get the actual audio format being output (sample rate, channels, codec)
     */
    getAudioFormat(): {
        sampleRate: number;
        channels: number;
        codec: "opus" | "aac" | null;
    };
    /**
     * Close and cleanup resources
     */
    close(): Promise<void>;
}

/**
 * Public types describing the data model wrapped by `VideolabComposer`.
 *
 * `VideolabComposer` is the library-owned counterpart to the host application's
 * `ProjectService`: it carries the project's pure data (assets + media items)
 * along with a small change-event channel so a host can react to mutations
 * without coupling the library to React or any UI framework.
 */

/** Kinds of mutations a `VideolabComposer` emits to subscribers. */
type VideolabComposerEventKind = 'media-added' | 'media-updated' | 'media-removed' | 'project-loaded';
/**
 * Event emitted by `VideolabComposer` after every mutation. Hosts that need
 * richer event payloads (e.g. undo metadata) should wrap `VideolabComposer`
 * and translate these into their own event types.
 */
interface VideolabComposerEvent {
    kind: VideolabComposerEventKind;
    /** GUID of the affected media item, when applicable. */
    guid?: string;
    /** Display name (asset filename or title text), when applicable. */
    fileName?: string;
}
/** Listener signature for `VideolabComposer.subscribe()`. */
type VideolabComposerListener = (event: VideolabComposerEvent) => void;
/**
 * One entry returned from `VideolabComposer.buildVideoSegmentsForExport()`.
 * `videoSource` is an empty File when `isTitle` is true.
 */
interface VideoExportSegment {
    videoGuid: string;
    startTimeMs: number;
    trimStartMs: number;
    durationMs: number;
    videoSource: File;
    zIndex: number;
    filterCss: string;
    speed: number;
    isReversed?: boolean;
    overlayX?: number;
    overlayY?: number;
    overlayWidth?: number;
    overlayHeight?: number;
    overlayRotation?: number;
    isOverlayFullscreen?: boolean;
    overlayBorder?: OverlayBorder;
    overlayShadow?: OverlayShadow;
    chromaKey?: ChromaKeyConfig;
    crop?: CropConfig;
    isTitle?: boolean;
    titleConfig?: TitleConfig;
}
/** One entry returned from `VideolabComposer.buildAudioTracksForExport()`. */
interface AudioExportTrack {
    id: string;
    fileName: string;
    startTimeMs: number;
    durationMs: number;
    volume: number;
    zIndex: number;
    trimStartMs: number;
    speed: number;
    isVideoAudio?: boolean;
    isReversed?: boolean;
    amplitude?: number;
    maxDurationMs?: number;
    audioFile?: File;
    bleeps?: BleepChildItem[];
}

/**
 * `VideolabComposer` — the library-owned data model for a video project.
 *
 * Pure data only: file assets + media items, plus the queries / mutations /
 * serialization that operate on them. No DOM, no React, no file system, no
 * audio extraction, no telemetry.
 *
 * Host applications wrap `VideolabComposer` in their own service to layer on
 * concerns like undo/redo, selection, file-system persistence, and audio
 * extraction. Hosts react to model mutations via `subscribe()`.
 */

/** Build a `VideoFileAsset` from a demuxer-produced `VideoDetails`. */
declare function videoDetailsToFileAsset(guid: string, fileName: string, fileSize: number, mimeType: string, vd: VideoDetails, file?: File): VideoFileAsset;
/** Reproduce a `VideoDetails` from a stored `VideoFileAsset` (back-compat). */
declare function fileAssetToVideoDetails(asset: VideoFileAsset): VideoDetails;
declare class VideolabComposer {
    projectName: string;
    private assets;
    private media;
    private listeners;
    constructor(projectName?: string);
    /** Subscribe to mutation events. Returns an unsubscribe function. */
    subscribe(listener: VideolabComposerListener): () => void;
    private emit;
    /** Shallow copy of all file assets. */
    getAllAssets(): AnyFileAsset[];
    getAsset(guid: string): AnyFileAsset | undefined;
    /** Returns the asset backing a media item, or undefined for titles. */
    getAssetForMediaItem(item: MediaItem): AnyFileAsset | undefined;
    getVideoAsset(guid: string): VideoFileAsset | undefined;
    /** Returns the runtime `File` for a media item, when one is attached. */
    getFileForMediaItem(itemGuid: string): File | undefined;
    /** Back-compat bridge: read `VideoDetails` shape for a stored video asset. */
    getVideoDetails(assetGuid: string): VideoDetails | undefined;
    /** Adds a pre-built asset. Generates a GUID if missing. Returns the guid. */
    addAsset(asset: AnyFileAsset): string;
    removeAsset(guid: string): void;
    /** Shallow-merges properties onto a stored asset. */
    updateAsset(guid: string, updates: Partial<AnyFileAsset>): void;
    /** Refreshes a video asset's codec/tracks/size from a fresh `VideoDetails`. */
    updateVideoAssetDetails(assetGuid: string, details: VideoDetails): void;
    /** Shallow copy of all top-level media items. */
    getAll(): MediaItem[];
    getVideoMedia(): VideoMediaItem[];
    /** Returns standalone audio items (excluding video-audio children). */
    getAudioItems(): AudioMediaItem[];
    getImageItems(): ImageMediaItem[];
    getTitleItems(): TitleMediaItem[];
    /** Searches only top-level items. */
    findByGuid(guid: string): MediaItem | undefined;
    /** Searches top-level items and nested video child items. */
    findByGuidDeep(guid: string): MediaItem | VideoChildItem | undefined;
    findByGroupId(groupId: string): VideoMediaItem[];
    /**
     * Finds the first non-title media item whose backing asset has a given
     * file name.
     */
    findByFileName(fileName: string): MediaItem | undefined;
    filterMedia(predicate: (item: MediaItem) => boolean): MediaItem[];
    someMedia(predicate: (item: MediaItem) => boolean): boolean;
    countMedia(predicate: (item: MediaItem) => boolean): number;
    get mediaCount(): number;
    forEachMedia(callback: (item: MediaItem) => void): void;
    /** Resolves the display name (asset filename or title text). */
    getMediaItemFileName(item: MediaItem): string;
    /** Shallow-merges properties onto a top-level media item. */
    updateMedia(guid: string, updates: Partial<MediaItem>): void;
    /** Updates a top-level item or any nested video child by GUID. */
    updateMediaDeep(guid: string, updates: Record<string, unknown>): void;
    /** Push a fully-formed `MediaItem`. Returns its guid. */
    pushMedia(item: MediaItem): string;
    removeFromTimeline(guid: string): void;
    /** Removes all items matching `predicate` and emits an event per item. */
    removeWhere(predicate: (item: MediaItem) => boolean): void;
    private computeAutoZIndex;
    /**
     * Adds a video file as a new `VideoMediaItem`. Reuses an existing asset when
     * one already exists with the same `fileName`. Returns the new item's guid.
     *
     * Z-index is assigned automatically: 0 when not overlapping any other video,
     * otherwise one above the highest existing video.
     */
    addVideoMedia(fileName: string, fileSize: number, startTime: number, duration: number, details: VideoDetails, file?: File, mimeType?: string): string;
    addTitleMedia(fileName: string, startTime: number, duration: number, titleConfig: TitleConfig): string;
    addImageMedia(fileName: string, fileSize: number, file: File, startTimeMs: number, durationMs: number, x: number, y: number, width: number, height: number, zIndex: number, mimeType?: string, effectType?: ImageMediaItem['effectType'], border?: OverlayBorder, shadow?: OverlayShadow, rotation?: number): string;
    addAudioMedia(fileName: string, fileSize: number, file: File, startTimeMs: number, durationMs: number, maxDurationMs: number, volume: number, zIndex: number, mimeType?: string, amplitude?: number, prompt?: string): string;
    /**
     * Attaches a pre-built `AudioChildItem` (e.g. host-extracted video audio) to
     * a video item. The library does not perform audio extraction itself — hosts
     * are expected to extract WAV or wire up streaming, then call this method.
     * Returns the child's guid, or null if the parent video is missing or
     * already has an attached audio child.
     */
    attachVideoAudio(videoGuid: string, audio: AudioChildItem): string | null;
    /**
     * Removes a media item by guid. If the guid identifies a nested child item
     * (transition, frame, bleep) the child is removed from its parent's items
     * array. When `removeOrphanedAsset` is true and no remaining media item
     * references the removed item's asset, the asset is also removed.
     */
    removeMedia(guid: string, removeOrphanedAsset?: boolean): void;
    /** Finds the topmost video item that contains the given timeline position. */
    private findVideoAtTime;
    /**
     * Adds a transition to the video at `startTime`. Only one transition of each
     * type is allowed per video — duplicate adds return null.
     */
    addTransition(transitionType: TransitionType, startTime: number, duration: number): string | null;
    /** Flattens all transitions from videos and titles, tagged with parent guid. */
    getAllTransitions(): Array<TransitionChildItem & {
        parentVideoGuid: string;
    }>;
    /**
     * Adds (or replaces) a frame overlay on the video at `startTime`. Only one
     * frame per video; an existing frame is replaced rather than appended.
     */
    addFrame(frameId: string, startTime: number, duration: number): string | null;
    removeFrame(videoGuid: string): void;
    /**
     * Adds a bleep to a video or audio parent. `startTimeMs` is parent-relative.
     * `durationMs` is clamped to ≥ 50ms.
     */
    addBleep(parentGuid: string, bleepKind: BleepKind, startTimeMs: number, durationMs: number, guid?: string): string | null;
    removeBleep(parentGuid: string, bleepGuid: string): void;
    /** Clamps `durationMs` to [50, 30000] ms. */
    updateBleepDuration(parentGuid: string, bleepGuid: string, durationMs: number): void;
    getBleeps(parentGuid: string): BleepChildItem[];
    /** Flattens all bleeps from all parents, tagged with parent guid. */
    getAllBleeps(): Array<BleepChildItem & {
        parentGuid: string;
    }>;
    /** Flattens all frames from all videos, tagged with parent guid. */
    getAllFrames(): Array<FrameChildItem & {
        parentVideoGuid: string;
    }>;
    /** Removes all media items and assets, emitting per-item removal events. */
    clear(): void;
    /**
     * Builds the array of video segments to feed into the export pipeline.
     * Includes video items with loaded `File` objects and all title items.
     * Returned segments are sorted by `startTimeMs` ascending.
     */
    buildVideoSegmentsForExport(): VideoExportSegment[];
    /**
     * Builds the array of audio tracks to feed into the audio mixer.
     * Each video's attached audio child is included (duration capped to the
     * parent video's duration, speed and reverse inherited). Standalone audio
     * items use their own speed.
     */
    buildAudioTracksForExport(): AudioExportTrack[];
    /**
     * Returns a JSON-safe snapshot of the composition. `File` objects and
     * runtime-only fields are excluded; `Uint8Array` codec fields on video
     * assets are converted to base64. Audio children are stripped from video
     * items because they are re-extracted by the host on load.
     */
    toJSON(): ProjectData;
    /**
     * Rehydrates a `VideolabComposer` from previously-serialized `ProjectData`.
     * Base64 codec fields are decoded back to `Uint8Array`. Audio children are
     * stripped from video items (hosts re-extract on load). Emits a
     * `project-loaded` event before returning.
     *
     * Note: `File` objects on assets are NOT restored — hosts must resolve
     * those separately (e.g. from a project folder) and attach them via
     * `updateAsset()` after construction.
     */
    static fromJSON(data: ProjectData): VideolabComposer;
    /**
     * Convenience wrapper: parses a `.videolab` JSON file and returns a fresh
     * `VideolabComposer`. Throws on parse failure.
     */
    static fromProjectFile(projectFile: File): Promise<VideolabComposer>;
}

/**
 * AudioExtractionService - Extracts audio from video files and converts to WAV format
 * Used for "detach audio" feature to create standalone audio files from video audio
 */

/**
 * Options for `AudioExtractionService.extractAudioFromFile`. Mirrors
 * `AudioExtractionOptions` but without the `demuxer` / `videoFileName`
 * fields, which are derived from the supplied `File`.
 */
interface AudioExtractionFromFileOptions {
    trimStartMs?: number;
    durationMs?: number;
    memoryBudgetBytes?: number;
    compressedSourceBudgetBytes?: number;
    targetChannels?: number;
}
/**
 * Convert any error thrown by `AudioExtractionService.extractAudioAsWAV` /
 * `extractAudioFromFile` into a single human-readable string with a
 * concrete next-step suggestion. Hosts can surface the result directly in
 * their UI without inspecting `AudioExtractionMemoryBudgetError` shapes.
 */
declare function formatAudioExtractionError(err: unknown): string;
interface AudioExtractionOptions {
    demuxer: IVideoDemuxer;
    videoFileName: string;
    /**
     * Optional trim window. When set, only the audio samples in
     * [trimStartMs, trimStartMs + durationMs) are decoded and written to the
     * output WAV. This skips both the full-file `decodeAudioData` call and the
     * memory-budget guard, which lets long sources (e.g. a 22-minute video
     * trimmed to 1 minute) extract successfully where the full-file path would
     * OOM or be rejected. Requires the demuxer to support ranged
     * `getAudioFrames({ startTimestamp, endTimestamp })` (true for MP4).
     */
    trimStartMs?: number;
    durationMs?: number;
    /**
     * Override the projected-PCM-bytes cap that the full-file extraction path
     * uses to reject sources that would OOM. Defaults to 500_000_000 (~500 MB).
     * Hosts running in environments with abundant memory (e.g. desktop browsers
     * with cross-origin isolation enabled) can raise this to accept longer
     * sources. Ignored for the ranged path because that path streams PCM in
     * bounded chunks.
     */
    memoryBudgetBytes?: number;
    /**
     * Override the compressed-source size cap that the full-file extraction
     * path uses to reject sources too large to load into a single ArrayBuffer
     * for `AudioContext.decodeAudioData`. Defaults to 1_500_000_000 (~1.5 GB).
     * Browsers can fail an `ArrayBuffer` allocation around 2 GB on 32-bit
     * builds; raise this at your own risk when you know the runtime can
     * handle larger contiguous allocations.
     */
    compressedSourceBudgetBytes?: number;
    /**
     * When set, the extractor folds the decoded audio down to this channel
     * count using the Web Audio standard ITU-R BS.775 coefficients. Useful for
     * 5.1 or 7.1 sources that the host wants to consume as stereo without
     * paying for a second downmix pass. Supported targets: 1 (mono) and 2
     * (stereo). When omitted, the source channel count is preserved.
     */
    targetChannels?: number;
}
/**
 * Thrown by `AudioExtractionService.extractAudioAsWAV` when the projected
 * decoded-PCM size or the compressed-source size exceeds the configured
 * (or default) budget. Hosts can catch this specifically to decide between
 * retrying with a higher budget, prompting the user, or falling back to
 * streaming. Use `reason` to disambiguate which cap was tripped.
 */
declare class AudioExtractionMemoryBudgetError extends Error {
    readonly code: "memory-budget-exceeded";
    readonly reason: 'pcm-budget-exceeded' | 'compressed-source-budget-exceeded';
    readonly sourceBytes: number;
    readonly estimatedPcmBytes: number;
    readonly budgetBytes: number;
    readonly compressedSourceBudgetBytes: number;
    constructor(params: {
        message: string;
        reason: 'pcm-budget-exceeded' | 'compressed-source-budget-exceeded';
        sourceBytes: number;
        estimatedPcmBytes: number;
        budgetBytes: number;
        compressedSourceBudgetBytes: number;
    });
}
interface ExtractedAudio {
    file: File;
    duration: number;
    sampleRate: number;
    channels: number;
    isRanged: boolean;
}
/**
 * extract audio from video and convert to WAV format
 */
declare class AudioExtractionService {
    /**
     * Convenience wrapper around `extractAudioAsWAV` that picks the right
     * demuxer for the supplied `File` and forwards its `name`. Use this when
     * you don't already hold a long-lived demuxer for the file.
     */
    static extractAudioFromFile(file: File, options?: AudioExtractionFromFileOptions): Promise<ExtractedAudio>;
    /**
     * extract audio from video file and return as WAV file
     */
    static extractAudioAsWAV(options: AudioExtractionOptions): Promise<ExtractedAudio>;
    /**
     * Ranged audio extraction via WebCodecs. Decodes only the
     * [trimStartMs, trimStartMs + durationMs) window from the source instead of
     * the entire file.
     */
    private static extractAudioRanged;
    /**
     * Extract AudioSpecificConfig from an MP4 esds box payload. Mirrors the
     * logic in AudioProcessor.extractAudioSpecificConfig; duplicated here so
     * extraction doesn't pull in the full processor.
     */
    private static extractAudioSpecificConfig;
    /**
     * create WAV file blob from raw PCM audio buffers
     */
    private static createWAVBlob;
    /**
     * write ASCII string to Uint8Array
     */
    private static writeString;
    /**
     * For every video item in `composer` that has an audio track in its source
     * file but no attached `AudioChildItem`, extract the source audio to WAV
     * and attach it via `composer.attachVideoAudio()`. Idempotent: video items
     * that already have an attached audio child are skipped.
     *
     * Hosts call this once before `composer.buildAudioTracksForExport()` so the
     * exported file includes each video's source audio. Failures are
     * non-fatal: a video whose audio cannot be decoded simply exports without
     * audio. Returns the number of items that had audio attached.
     *
     * When `outputHints` is provided, the method conservatively skips
     * extraction for any video item the exporter will mux-copy via passthrough
     * (the source AAC frames are used directly, so the WAV would just be
     * wasted CPU and memory). Omit `outputHints` to force extraction for every
     * eligible video item.
     */
    static attachSourceAudioForAll(composer: VideolabComposer, outputHints?: {
        width?: number;
        height?: number;
        outputCodec?: string;
        containerFormat?: 'mp4' | 'webm';
    }): Promise<number>;
    /**
     * Predicate: returns true when `videoItem` will almost certainly be
     * mux-copied via passthrough during export, which means the exporter will
     * grab AAC frames directly from the source demuxer and a separate WAV
     * extraction would be unused work.
     *
     * Mirrors the conservative subset of `VideoExporter.canPassthrough` and
     * the audio processor's "isAudioUnmodified" gate. Returns false on any
     * doubt: if this predicate is wrong, the export proceeds as if no audio
     * was attached and the output is silent, so be strict.
     */
    private static willLikelyPassthrough;
}

/**
 * Audio Buffer Conversion Utilities
 * Converts Float32Array planar buffers from AudioProcessor to Web Audio API AudioBuffer
 */
/**
 * Convert Float32Array channel buffers to Web Audio API AudioBuffer
 * @param channelBuffers - planar audio buffers (one Float32Array per channel)
 * @param sampleRate - sample rate in Hz (e.g., 48000)
 * @param audioContext - Web Audio API AudioContext
 * @returns AudioBuffer ready for Web Audio API playback
 */
declare function convertToAudioBuffer(channelBuffers: Float32Array[], sampleRate: number, audioContext: AudioContext): Promise<AudioBuffer>;

/**
 * MP3 Parser - Extracts encoded frames from MP3 files
 * Parses MPEG-1/2/2.5 Layer III (MP3) container format
 *
 * MP3 Frame Structure:
 * - ID3v2 tag (optional, at start)
 * - Sequence of MP3 frames:
 *   - 4-byte header (sync word + parameters)
 *   - Variable-length audio data
 * - ID3v1 tag (optional, at end)
 */
interface MP3Frame {
    data: Uint8Array;
    timestamp: number;
    duration: number;
    sampleRate: number;
    channels: number;
    samplesPerFrame: number;
}
interface MP3Info {
    frames: MP3Frame[];
    sampleRate: number;
    channels: number;
    duration: number;
}
declare class MP3Parser {
    /**
     * Parse MP3 file and extract all frames
     */
    static parse(arrayBuffer: ArrayBuffer): MP3Info;
    /**
     * Skip ID3v2 tag at start of file
     */
    private static skipID3v2Tag;
    /**
     * Parse MP3 frame header (4 bytes)
     */
    private static parseHeader;
}

/**
 * VideoExporter - Multi-segment video export orchestrator with centralized encoder management
 *
 * PROBLEM SOLVED:
 * Traditional video editing concatenates segments by copying frames from source files. This fails when:
 * 1. Multiple source files (can't copy frames across different containers)
 * 2. Trimmed segments (need to decode → re-encode trimmed portions)
 * 3. Overlays/compositing (requires decoding + canvas rendering + re-encoding)
 * 4. Mixed codecs (H.264 + VP9 can't be concatenated)
 *
 * VideoExporter solves this by:
 * - Decoding frames from any number of source files
 * - Re-encoding all frames with a SINGLE shared encoder (ensures codec consistency)
 * - Handling segment gaps (timeline positions may be non-contiguous)
 * - Synchronizing audio tracks with keyframe-snapped video segments
 *
 * ARCHITECTURE OVERVIEW:
 *
 *   ┌─────────────────────────────────────────────────────────────┐
 *   │ VideoExporter (Orchestrator)                                │
 *   │                                                              │
 *   │  ┌──────────────────────────────────────────────────────┐  │
 *   │  │ Demuxer Cache (one per unique source file)           │  │
 *   │  │  source1.mp4 → Demuxer1                              │  │
 *   │  │  source2.webm → Demuxer2                             │  │
 *   │  └──────────────────────────────────────────────────────┘  │
 *   │                                                              │
 *   │  ┌──────────────────────────────────────────────────────┐  │
 *   │  │ FrameDecoderManager Cache (one per source file)      │  │
 *   │  │  source1.mp4 → Manager1 (seeking, frame extraction)  │  │
 *   │  │  source2.webm → Manager2                             │  │
 *   │  └──────────────────────────────────────────────────────┘  │
 *   │                                                              │
 *   │  ┌──────────────────────────────────────────────────────┐  │
 *   │  │ SINGLE FrameProcessor (shared encoder)                │  │
 *   │  │  - WebCodecs VideoEncoder (ONE for ALL segments)      │  │
 *   │  │  - Ensures consistent SPS/PPS across all frames       │  │
 *   │  │  - H.264: Produces identical avcC configuration       │  │
 *   │  └──────────────────────────────────────────────────────┘  │
 *   │                                                              │
 *   │  ┌──────────────────────────────────────────────────────┐  │
 *   │  │ AudioProcessor (multi-track mixing)                   │  │
 *   │  │  - Mixes audio from all sources                       │  │
 *   │  │  - Syncs with keyframe-snapped video                  │  │
 *   │  └──────────────────────────────────────────────────────┘  │
 *   └─────────────────────────────────────────────────────────────┘
 *
 * SEGMENT PROCESSING FLOW:
 *
 * For each video segment:
 * 1. Keyframe Snapping (VideoAnalyzer.snapToKeyframes):
 *    - Adjust trimStartMs to nearest keyframe (ensures decoder independence)
 *    - Adjust durationMs to end at keyframe
 *    - Track deltas (trimDelta, durationDelta)
 *
 * 2. Audio Synchronization:
 *    - Find matching audio track (same source, similar timeline position)
 *    - Apply same trimDelta/durationDelta to audio (keeps A/V in sync)
 *
 * 3. Frame Extraction (FrameDecoderManager):
 *    - Seek to segment.trimStartMs in source file
 *    - Extract raw encoded frames (no decoding yet)
 *    - Stop at segment.trimStartMs + segment.durationMs
 *
 * 4. Frame Processing (FrameProcessor):
 *    - Decode frames (H.264: batch GOP decode, VP8/VP9: frame-by-frame)
 *    - Apply overlays/compositing (if present)
 *    - Re-encode with shared encoder
 *    - Normalize timestamps (0-based per segment)
 *
 * 5. Timeline Positioning:
 *    - Add segment.startTimeMs to each frame's timestamp
 *    - Places frames at correct absolute timeline position
 *    - Handles gaps between segments (non-contiguous timestamps)
 *
 * 6. Muxing:
 *    - Sort all frames by timestamp (across all segments)
 *    - Interleave video + audio frames
 *    - Generate final video file
 *
 * CRITICAL DESIGN DECISIONS:
 *
 * 1. Single Encoder for All Segments (MOST CRITICAL):
 *    - Problem: Each VideoEncoder instance produces unique SPS/PPS (avcC configuration)
 *    - Symptom: Mixing frames from different encoders = decoder corruption (illegal reference frames)
 *    - Solution: ONE FrameProcessor/encoder for ALL segments
 *    - Result: Consistent avcC across entire video, decoder stays happy
 *
 * 2. Audio Track Synchronization:
 *    - Problem: Video keyframe snapping changes trim points (e.g., 34780ms → 35900ms)
 *    - Symptom: Audio plays at original trim point, video plays at snapped keyframe = 1s desync
 *    - Solution: Apply same trimDelta/durationDelta to matching audio tracks
 *    - Matching criteria: Same timeline position (±500ms) AND same original trim value (±200ms)
 *
 * 3. Timestamp Normalization per Segment:
 *    - Problem: Source frames have timestamps relative to source file (e.g., segment 2 starts at 35900ms)
 *    - Symptom: Output video duration = last segment's end timestamp (e.g., 94s instead of 60s)
 *    - Solution: FrameProcessor normalizes each segment to 0-based timestamps, then add segment.startTimeMs
 *    - CRITICAL: Must recreate H264Processor/VP8VP9Processor per segment with correct timestampOffset
 *
 * 4. FrameDecoderManager Reuse:
 *    - Efficiency: One manager per unique source file (not per segment)
 *    - Benefit: Seeking within same file is fast (no decoder recreation)
 *    - Example: Segment 1 (0-30s) and segment 3 (60-90s) from same file → reuse same manager
 *
 * KEY COMPONENTS:
 *
 * - demuxerCache: Map<sourceKey, IVideoDemuxer>
 *   - One demuxer per unique video source file
 *   - Cache key: `${fileName}-${fileSize}`
 *   - Provides frame metadata and raw frame data
 *
 * - decoderEngines: Map<sourceKey, FrameDecoderManager>
 *   - One manager per unique video source file
 *   - Efficient seeking and frame extraction without decoding
 *   - Reused across all segments from same source
 *
 * - frameProcessor: FrameProcessor (SINGLE SHARED INSTANCE)
 *   - WebCodecs VideoEncoder for re-encoding frames
 *   - H.264: Batch GOP processing with decoder state management
 *   - VP8/VP9: Frame-by-frame processing
 *   - Captures avcC after first segment, reuses for all segments
 *
 * - audioProcessor: AudioProcessor
 *   - Mixes audio from all sources (video audio + dropped audio files)
 *   - Applies volume controls and fade effects
 *   - Re-encodes to target codec (AAC for MP4, Opus for WebM)
 *
 * INTEGRATION WITH OTHER SERVICES:
 *
 * - FrameDecoderManager: Efficient frame extraction from source files
 *   - seekToTimestamp(ms): Position to target frame
 *   - moveNext(): Advance to next frame
 *   - getCurrentRawFrame(): Get encoded frame data (no decoding)
 *
 * - VideoAnalyzer: Keyframe snapping analysis
 *   - snapToKeyframes(mediaItem, demuxer): Adjust trim points to keyframes
 *   - Returns: trimStartMs, durationMs, deltas for audio sync
 *
 * - FrameProcessor: Frame decoding, compositing, and re-encoding
 *   - processFrames(frames[], forceKeyframe): Decode → compose → encode
 *   - getAvcCBox(): Retrieve SPS/PPS configuration for muxer
 *   - MUST be reinitialized per segment with correct timestampOffset
 *
 * - AudioProcessor: Multi-source audio mixing
 *   - processAudio(mediaItems, droppedAudio): Mix all audio tracks
 *   - getCodecDescription(): Get AAC/Opus configuration for muxer
 *
 * PERFORMANCE CHARACTERISTICS:
 *
 * - Memory: Processes segments sequentially (one segment in memory at a time)
 * - Seeking: Reuses FrameDecoderManagers for same source (fast forward seeks)
 * - Encoding: Single encoder instance (no recreation overhead between segments)
 * - Audio: Batch processing (all tracks mixed in one pass)
 *
 * Typical 60s video (2 segments, 1080p, H.264):
 * - Initialization: ~200ms (demuxer + decoder manager creation)
 * - Frame extraction: ~50ms per segment (seeking + metadata reading)
 * - Frame processing: ~5-10s per segment (decode + encode)
 * - Audio processing: ~500ms (mixing + encoding)
 * - Muxing: ~200ms (interleaving + file generation)
 * - Total: ~15-20s
 *
 * CURRENT LIMITATIONS:
 *
 * 1. Single Codec Constraint:
 *    - All segments must have same source codec (e.g., all H.264 or all VP9)
 *    - Mixing H.264 + VP9 sources will log warning but may produce corrupt output
 *    - Future: Separate FrameDecoder/FrameEncoder architecture for codec-agnostic mixing
 *
 * 2. AudioProcessor Demuxer Limitation:
 *    - AudioProcessor accepts single demuxer in constructor
 *    - Currently uses first segment's demuxer as placeholder
 *    - Multi-source audio works via droppedAudio tracks (separate File objects)
 *    - Future: Extend AudioProcessor to accept multiple demuxers
 *
 * USAGE EXAMPLE:
 *
 * ```typescript
 * const exporter = new VideoExporter(mp4Muxer, {
 *   videoSegments: [
 *     { videoSource: file1, startTimeMs: 0, trimStartMs: 0, durationMs: 30000, ... },
 *     { videoSource: file1, startTimeMs: 35000, trimStartMs: 60000, durationMs: 25000, ... }
 *   ],
 *   audioTracks: [
 *     { fileName: 'file1 (Audio)', startTimeMs: 0, trimStartMs: 0, durationMs: 30000, ... },
 *     { fileName: 'file1 (Audio)', startTimeMs: 35000, trimStartMs: 60000, durationMs: 25000, ... }
 *   ],
 *   mediaItems: [...], // Project media items
 *   width: 1920,
 *   height: 1080,
 *   outputCodec: 'avc1.64001f'
 * });
 *
 * const videoBlob = await exporter.export();
 * ```
 *
 * FUTURE ENHANCEMENTS:
 *
 * - Parallel segment processing (encode segment 2 while extracting segment 3)
 * - Hardware acceleration hints (WebCodecs supports GPU encoding)
 * - Adaptive bitrate selection based on source quality
 * - Scene detection for automatic keyframe placement
 * - Codec-agnostic architecture (mix H.264 + VP9 + AV1 sources)
 */

interface VideoSegmentInfo {
    videoGuid: string;
    startTimeMs: number;
    trimStartMs: number;
    durationMs: number;
    videoSource: File;
    zIndex: number;
    filterCss?: string;
    isTitle?: boolean;
    titleConfig?: TitleConfig;
    speed?: number;
    isReversed?: boolean;
    overlayX?: number;
    overlayY?: number;
    overlayWidth?: number;
    overlayHeight?: number;
    overlayRotation?: number;
    isOverlayFullscreen?: boolean;
    overlayBorder?: OverlayBorder;
    overlayShadow?: OverlayShadow;
    chromaKey?: ChromaKeyConfig;
    crop?: CropConfig;
    originalTitleStartMs?: number;
    originalTitleDurationMs?: number;
}
interface VideoExportOptions {
    videoSegments: VideoSegmentInfo[];
    audioTracks: TimelineAudioMedia[];
    mediaItems: MediaItem[];
    getFileForItem: (item: MediaItem) => File | undefined;
    width: number;
    height: number;
    outputCodec: string;
    /**
     * Override the encoder target bitrate (bits/sec). When omitted, the
     * exporter picks a bitrate scaled to the output resolution.
     */
    bitrate?: number;
    /**
     * Override the encoder target frame rate (fps). When omitted, the
     * exporter uses the source video's frame rate (or 30 fps for
     * encoder-only content).
     */
    frameRate?: number;
    /**
     * When true, the export pipeline overlays a watermark image on each frame.
     * The watermark bytes are fetched from the configured AssetResolver via
     * `resolveWatermarkImage()`. If no resolver is configured (or it returns null),
     * the export proceeds without a watermark.
     */
    watermarkEnabled?: boolean;
    /**
     * Encoder speed/quality trade-off. Defaults to `'quality'`. Set to
     * `'realtime'` on hardware-encoder browsers to roughly halve encode wall
     * time at the cost of larger output files for the same visual quality.
     */
    encoderSpeed?: EncoderLatencyMode;
    abortSignal?: AbortSignal;
    onProgress?: (info: {
        percentage: number;
        currentSegment: number;
        totalSegments: number;
        frameProcessed: number;
        totalFrames: number;
    }) => void;
}
declare class VideoExporter {
    private muxer;
    private options;
    private demuxerCache;
    private audioProcessor;
    private frameProcessor;
    private decoderEngines;
    private overlayDecoderEngines;
    private overlayDecoderServices;
    private currentSegmentIndex;
    constructor(muxer: IVideoMuxer, options: VideoExportOptions);
    private computeBaseGuidSet;
    private isOverlaySegment;
    private isBaseSegment;
    private getOverlaySegmentsInRange;
    private mapChromaKeyToTimeline;
    private mapCropToTimeline;
    private getOverlayEndTimestamps;
    private createVideoOverlayProvider;
    private checkAborted;
    /**
     * get or create demuxer for a video file
     */
    private getDemuxerForSource;
    /**
     * get or create decoder engine for a video source
     */
    private getDecoderEngineForSource;
    /**
     * snap segment trim points to nearest keyframes
     * NOTE: this is now a no-op for transcoded segments. all segments reaching
     * this function are transcoded (passthrough requires trimStartMs===0 and
     * is gated above), so we always take the frame-accurate trim path: the
     * seek-target realign below backs the decoder to the prior keyframe and
     * setExplicitTranscodeTimestampOffset(originalStartTimeMs) tells the codec
     * processor to decode pre-roll frames for state but encode only from the
     * user's exact trim. snapping here would drift the user-visible cut by
     * several frames (up to the keyframe interval, e.g. ~2s for typical web video).
     */
    private snapSegmentToKeyframes;
    /**
     * check if segment is eligible for passthrough (no transcoding)
     * passthrough is only used for single-segment exports with no modifications
     */
    private canPassthrough;
    /**
     * extract raw frames for passthrough (no decoding/encoding)
     * frames are passed directly from demuxer to muxer
     */
    private extractRawFramesForPassthrough;
    /**
     * export video
     */
    export(): Promise<Blob>;
    /**
     * detect output format based on source files and transcoding requirements
     */
    private detectOutputFormat;
    /**
     * initialize audio processor for multi-source audio mixing
     */
    private initializeAudioProcessor;
    /**
     * determine audio codec based on video codec
     */
    private getAudioCodecForVideoCodec;
    /**
     * process audio from all sources
     * @param actualVideoDurationMs - actual video duration from processed frames (after keyframe snapping)
     * @param videoPassthrough - whether the video is in passthrough mode; when false, the audio
     *   processor must always mix (the exporter only mux-copies source audio when both video and
     *   audio are passthrough).
     */
    private processAudio;
    private generateGapFrames;
    private generateTitleFrames;
    /**
     * calculate total duration from all timeline content (video segments, audio tracks, media items)
     * returns max timeline position across all content types
     */
    private calculateTotalDuration;
    /**
     * close and clean up resources
     */
    close(): Promise<void>;
}

/**
 * VideoTranscoder - Transcodes video to H.264 Main Profile for export
 *
 * PURPOSE:
 * Converts video codecs during export when transcoding is needed:
 * - H.264 High Profile → H.264 Main Profile (broader compatibility)
 * - H.265/HEVC → H.264 (Safari, Chrome with hardware decoder)
 * - VP8/VP9 → H.264 (all browsers)
 * - When overlays/effects require re-encoding
 *
 * STRATEGY:
 * 1. Extract all frames from source video
 * 2. Decode → Re-encode to H.264 Main Profile
 * 3. Capture avcC box (SPS/PPS codec config) from encoder
 * 4. Mux to MP4 with proper codec configuration
 *
 * OUTPUT:
 * - H.264 Main Profile (avc1.4d0020) - broad device compatibility
 * - MP4 container
 * - Proper avcC box for reliable playback
 *
 * PERFORMANCE:
 * - Uses native hardware decode/encode (fast on supported platforms)
 * - Reuses FrameProcessor from export pipeline (battle-tested)
 * - ~15-30 seconds for typical 2-minute video
 */

/**
 * progress callback for conversion operations
 */
interface ConversionProgress {
    stage: 'checking' | 'decoding' | 'encoding' | 'muxing' | 'complete';
    percentage: number;
    message: string;
}
type ConversionProgressCallback = (progress: ConversionProgress) => void;
/**
 * result from conversion operation
 */
interface ConversionResult {
    converted: boolean;
    outputFile: File;
    originalCodec?: string;
    outputCodec?: string;
}
declare class VideoTranscoder {
    /**
     * check if a video file needs conversion to H.264
     */
    static needsConversion(demuxer: IVideoDemuxer): Promise<boolean>;
    /**
     * check if codec is H.264
     */
    private static isH264;
    /**
     * check if codec is H.265/HEVC
     */
    private static isH265;
    /**
     * check if codec is H.264 High Profile CABAC
     * High Profile (avc1.64xxxx) has unreliable WebCodecs decoding during editing
     * Convert to Main Profile (avc1.4dxxxx) on import for reliable transcoding
     */
    private static isHighProfileH264;
    /**
     * check if browser can decode a specific codec
     */
    static canDecode(codec: string, width: number, height: number): Promise<boolean>;
    /**
     * check if browser can encode to H.264
     */
    static canEncodeH264(width: number, height: number): Promise<boolean>;
    /**
     * convert video file to H.264 if needed
     */
    static convertToH264IfNeeded(file: File, demuxer: IVideoDemuxer, onProgress?: ConversionProgressCallback): Promise<ConversionResult>;
    /**
     * perform the actual conversion from source codec to H.264
     */
    private static performConversion;
    /**
     * transcode frames from source codec to H.264
     */
    private static transcodeFrames;
    /**
     * mux encoded frames to MP4 file
     */
    private static muxToMP4;
}

/**
 * Result of keyframe snapping analysis
 */
interface KeyframeSnapResult {
    trimStartMs: number;
    durationMs: number;
    startSnapped: boolean;
    endSnapped: boolean;
    startDelta: number;
    endDelta: number;
}

/**
 * VideoAnalyzer - Analyzes video segments to determine processing requirements
 *
 * Centralizes logic for:
 * - Detecting when video segments need re-encoding (cannot use passthrough)
 * - Determining if keyframe snapping should be applied
 * - Performing keyframe snapping adjustments
 * - Selecting optimal output format and codec
 */

declare class VideoAnalyzer {
    /**
     * Check if video segment should have keyframe snapping applied
     *
     * Keyframe snapping ensures trim points align with keyframes to avoid
     * quality degradation from mid-GOP trimming
     */
    static needsSnapToKeyframe(videoItem: VideoMediaItem): boolean;
    /**
     * Snap trim points to nearest keyframes
     *
     * This method analyzes keyframe positions and adjusts trim points to
     * align with keyframes, preventing quality degradation from mid-GOP trimming.
     *
     * @returns Adjusted trim values with snapping information
     */
    static snapToKeyframes(videoItem: VideoMediaItem, demuxer: IVideoDemuxer): Promise<KeyframeSnapResult>;
}

/**
 * renders animated title card frames to a canvas.
 *
 * animation types:
 * - none: all lines rendered at once, static
 * - topDown: lines appear from top and scroll downward
 * - bottomUp: lines appear from bottom and scroll upward
 * - fromLeft: lines appear one at a time from the left, slide to center, fade out
 * - fromRight: lines appear one at a time from the right, slide to center, fade out
 * - perspectiveCrawl: text scrolls bottom-to-top with perspective vanishing point effect
 * - captionsTop: all lines joined as a horizontal ticker scrolling across the top
 * - captionsMiddle: all lines joined as a horizontal ticker scrolling across the middle
 * - captionsBottom: all lines joined as a horizontal ticker scrolling across the bottom
 *
 * the full title text is distributed across the duration so that
 * all lines have appeared by the end.
 */
declare class TitleCardRenderer {
    private config;
    private lines;
    private canvasWidth;
    private canvasHeight;
    private referenceHeight;
    private backgroundImage;
    private backgroundImageLoading;
    private onBackgroundImageLoaded;
    constructor(config: TitleConfig, width?: number, height?: number, referenceHeight?: number);
    /** register a callback invoked when the background image finishes loading */
    setOnBackgroundImageLoaded(callback: (() => void) | null): void;
    private loadBackgroundImageFromFile;
    private loadBackgroundImageViaElement;
    /** pre-load the background image so it's ready for the first renderFrame call */
    preloadBackgroundImage(): Promise<void>;
    renderFrame(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, progress: number): void;
    private renderStatic;
    private renderTopDown;
    private renderBottomUp;
    private renderFromLeft;
    private renderFromRight;
    private renderFromSide;
    private renderPerspectiveCrawl;
    private renderCaptionsAtY;
    private isRTLText;
    private drawStrikethrough;
    renderFrameAtTime(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, timeMs: number, durationMs: number): void;
    generateThumbnail(width: number, height: number, progress?: number): string;
}

/**
 * Segment Analysis Utilities
 *
 * Analyzes video segments to determine:
 * - Which segments need transcoding
 * - Where keyframes should be inserted
 * - Output format based on source files
 */

interface OutputFormatDecision {
    containerFormat: 'mp4' | 'webm';
    targetCodec: string;
    reason: string;
}
/**
 * detect output format based on source files and transcoding requirements
 * If WebM source requires transcoding (overlays, left-trim), output MP4 instead
 */
declare function detectOutputFormat(segments: VideoSegmentInfo[], mediaItems?: MediaItem[]): OutputFormatDecision;

/**
 * Export resolution preset (width × height with display label).
 */
interface ExportResolution {
    width: number;
    height: number;
    /** e.g. '1080p', '720p', 'Source' */
    label: string;
}
/**
 * Per-source-file info used by the processing estimator.
 */
interface VideoProcessingSourceFile {
    fileName: string;
    /** milliseconds */
    duration: number;
}
/**
 * Aggregate info describing what the export pipeline will do for a project.
 *
 * Consumed by the processing-time estimator and by host UIs that want to show
 * "what will happen when I export?" before kicking off the actual encode.
 */
interface VideoProcessingInfo {
    sourceFiles: VideoProcessingSourceFile[];
    /** total output duration in milliseconds */
    totalDuration: number;
    segmentCount: number;
    width: number;
    height: number;
    willTranscode: boolean;
    /** translation key (host-resolved) explaining why transcoding is needed */
    transcodeReason: string;
    /** source video codec id, used for estimate tuning */
    sourceCodec: string;
    /** source frame rate (fps) */
    frameRate: number;
    /** overlays/transitions require compositing per frame */
    hasOverlays: boolean;
    /** video filters require canvas re-draw per frame */
    hasFilters: boolean;
    /**
     * Green screen (chroma key) is active on at least one segment. Keying is a
     * per-pixel read/modify/write pass, so it is the most expensive per-frame
     * operation. Its cost is scaled by the two fractions below.
     */
    hasChromaKey?: boolean;
    /**
     * Fraction (0-1) of the total output duration where green screen keying is
     * active, i.e. the effect's time range divided by the total duration. 1 when
     * keying runs for the whole clip. Only used when `hasChromaKey` is true.
     */
    chromaKeyDurationFraction?: number;
    /**
     * Fraction (0-1) of the frame area inside the green screen region. 1 when the
     * whole frame is keyed. The per-pixel loop scales with this, while the
     * full-frame pixel read/write does not. Only used when `hasChromaKey` is true.
     */
    chromaKeyRegionFraction?: number;
    /** resolution presets the host should offer as choices */
    availableResolutions: ExportResolution[];
    /**
     * When the caller intends to route the export through the remux fast-path,
     * this distinguishes a pure container copy from one that also re-encodes
     * audio. The estimator uses a much faster cost model for remux than for
     * encoder-passthrough, and adds an audio-transcode term when applicable.
     * Omit (or undefined) when no remux is planned.
     */
    remuxKind?: 'pure' | 'audio-transcode';
}

/**
 * Processing time estimator for video export.
 *
 * Estimates are based on frame count (duration × fps) with per-codec cost multipliers,
 * measured empirically at 1080p on modern hardware (Chrome/Edge 2026).
 *
 * Each codec has a specific cost profile reflecting its decode complexity:
 * - H.265→H.264: streaming decode + cross-codec encode (most expensive)
 * - H.264→H.264: same-codec GOP re-encode
 * - VP8/VP9: simpler codec, fast decode
 * - Passthrough: raw frame copy, no decode/encode
 */

/** estimate processing time in milliseconds */
declare function estimateProcessingTime(info: VideoProcessingInfo): number;

/**
 * High-level export facade.
 *
 * Wraps the common flow of:
 *   1. attaching source video audio (so the export includes audio),
 *   2. building video segments and audio tracks from a `VideolabComposer`,
 *   3. choosing MP4 vs WebM and a target codec,
 *   4. constructing the matching muxer,
 *   5. running `VideoExporter.export()`.
 *
 * Hosts that need more control can still call the underlying pieces directly:
 * `AudioExtractionService.attachSourceAudioForAll`,
 * `composer.buildVideoSegmentsForExport()`,
 * `composer.buildAudioTracksForExport()`,
 * `detectOutputFormat()`,
 * `new MP4Muxer | WebMMuxer(...)`,
 * `new VideoExporter(muxer, options).export()`.
 */

interface RunExportProgress {
    percentage: number;
    currentSegment: number;
    totalSegments: number;
    frameProcessed: number;
    totalFrames: number;
}
interface RunExportOptions {
    /**
     * Override the export resolution. When omitted, the first video item's
     * resolution is used (falling back to 1280x720 when unknown).
     */
    width?: number;
    height?: number;
    /**
     * Override the encoder target bitrate (bits/sec). When omitted, the
     * exporter picks a bitrate scaled to the output resolution.
     */
    bitrate?: number;
    /**
     * Override the encoder target frame rate (fps). When omitted, the
     * exporter uses the source video's frame rate (or 30 fps for
     * encoder-only content).
     */
    frameRate?: number;
    /**
     * Force the container format. When omitted, the container is chosen
     * automatically based on the source files (MP4 is the typical result;
     * single-segment WebM passthrough stays as WebM). Setting this to
     * `'mp4'` for a WebM source triggers transcoding into MP4.
     */
    containerFormat?: 'mp4' | 'webm';
    /** Forwarded to `VideoExporter`. Requires a configured `AssetResolver.resolveWatermarkImage`. */
    watermarkEnabled?: boolean;
    /**
     * Encoder speed/quality trade-off forwarded to the per-frame encoder.
     * - `'quality'` (default): best output for a given bitrate, slower encode.
     * - `'realtime'`: faster encode (typically 2-3x on hardware encoders) at
     *   the cost of larger file size for the same visual quality. Use for
     *   streaming-target exports where wall-clock time matters more than
     *   per-byte efficiency.
     */
    encoderSpeed?: EncoderLatencyMode;
    /** Forwarded to `VideoExporter` for cooperative cancellation. */
    abortSignal?: AbortSignal;
    /** Per-frame progress callback. */
    onProgress?: (info: RunExportProgress) => void;
    /**
     * When true (the default), `AudioExtractionService.attachSourceAudioForAll`
     * is called before building tracks so each video's source audio is included
     * in the export. Set to false if the host has already attached audio (or
     * deliberately wants silent output).
     */
    attachSourceAudio?: boolean;
}
interface RunExportResult {
    blob: Blob;
    containerFormat: 'mp4' | 'webm';
    fileExtension: 'mp4' | 'webm';
}
/**
 * Run an export end-to-end and return the resulting `Blob` plus the chosen
 * container format. Throws if the composer has no exportable video segments.
 */
declare function runExport(composer: VideolabComposer, options?: RunExportOptions): Promise<RunExportResult>;
/**
 * Convenience: pick the right file extension (`'mp4'` or `'webm'`) for the
 * given composer using the same `detectOutputFormat` rules that `runExport`
 * will apply. Useful for naming the output file before the export completes.
 */
declare function outputExtensionFor(composer: VideolabComposer): 'mp4' | 'webm';
interface EstimateExportTimeOptions {
    /** Override export width (defaults to first video asset's width). */
    width?: number;
    /** Override export height (defaults to first video asset's height). */
    height?: number;
}
/**
 * Estimate the wall-clock time (in milliseconds) it will take to export the
 * given composer. Uses the same resolution and output-format resolution as
 * `runExport`, then delegates to `estimateProcessingTime`. Returns 0 when the
 * composer has no exportable video segments.
 *
 * Intended for UIs that want to show "this will take about N seconds" before
 * the export starts. The estimate is best-effort.
 */
declare function estimateExportTime(composer: VideolabComposer, options?: EstimateExportTimeOptions): number;
interface EstimateExportTimeForVideoOptions {
    /**
     * Whether the export will transcode (defaults to true, which is the
     * worst-case for the estimate). Set false only when you know the export
     * will be a pure passthrough of the source.
     */
    willTranscode?: boolean;
    /**
     * Set true when the caller will route the export through the remux
     * fast-path (`remuxFile`) rather than the encoding pipeline. The remuxer
     * can passthrough codecs that the encoder cannot (notably H.265), so this
     * flag suppresses the internal "H.265 always transcodes" override and
     * lets `willTranscode: false` produce a passthrough estimate.
     */
    canRemux?: boolean;
    /**
     * The remux strategy chosen for this export (typically the result of
     * `probeRemuxStrategy` or `isRemuxable`). When supplied, the estimator
     * uses the remux cost model and distinguishes pure container-copy from
     * audio-transcode-remux. Implies `canRemux: true` and `willTranscode:
     * false`; callers do not need to set those when passing a strategy.
     * Pass `null` (or omit) for non-remux exports.
     */
    remuxStrategy?: RemuxStrategy | null;
    /** Whether the export will composite overlays (image/title/frame). */
    hasOverlays?: boolean;
    /** Whether the export will apply video filters. */
    hasFilters?: boolean;
    /** Whether the export applies a green screen (chroma key) effect. */
    hasChromaKey?: boolean;
    /**
     * Fraction (0-1) of the total duration the green screen keying covers.
     * Defaults to 1 (whole clip) when `hasChromaKey` is true and omitted.
     */
    chromaKeyDurationFraction?: number;
    /**
     * Fraction (0-1) of the frame area the green screen region covers.
     * Defaults to 1 (whole frame) when `hasChromaKey` is true and omitted.
     */
    chromaKeyRegionFraction?: number;
    /** Override the export width (defaults to the source video width). */
    width?: number;
    /** Override the export height (defaults to the source video height). */
    height?: number;
    /** Override the duration to estimate (defaults to the source duration). */
    durationMs?: number;
    /** Override the export frame rate (defaults to the source frame rate). */
    frameRate?: number;
}
/**
 * Estimate the wall-clock export time (in milliseconds) for a single
 * source video, given just its `VideoDetails`. Useful for hosts that want
 * to show an estimate as soon as the user picks a file, before any
 * composer has been built. The estimate assumes transcoding by default
 * (the typical case); pass `willTranscode: false` for passthrough-only
 * exports.
 */
declare function estimateExportTimeForVideo(details: VideoDetails, options?: EstimateExportTimeForVideoOptions): number;

/**
 * builds available resolution presets for a given source width/height.
 * preserves aspect ratio, includes source as first option, only includes
 * standard resolutions smaller than or equal to the source.
 */
declare function buildResolutionPresets(sourceWidth: number, sourceHeight: number): ExportResolution[];

/**
 * Crop helpers.
 *
 * When the entire video is cropped and exported, the output frame is sized to a
 * standard resolution close to the selected region rather than the source frame.
 * `pickStandardCropSize` chooses that resolution, and `computeCropDrawRect`
 * places the region centered on a black background within any output frame.
 */

/** a discrete output frame size in pixels */
interface CropSize {
    width: number;
    height: number;
}
/**
 * standard 16:9 landscape frame sizes, smallest to largest. the portrait
 * variants are the same pairs with width/height swapped.
 */
declare const STANDARD_LANDSCAPE_SIZES: readonly CropSize[];
/**
 * pick a standard output frame size close to a cropped region. the region's
 * orientation (portrait when taller than wide, otherwise landscape) selects the
 * family of sizes; the smallest size whose width and height both cover the
 * region is returned so the region fits centered at native scale. when the
 * region is larger than every standard size, the largest size is returned.
 */
declare function pickStandardCropSize(regionWidth: number, regionHeight: number): CropSize;
/**
 * compute where a cropped region is drawn within an output frame. the region is
 * centered and scaled down to fit when larger than the frame, preserving its
 * aspect ratio; smaller regions keep their native size. this mirrors the draw
 * performed by the export compositor.
 */
declare function computeCropDrawRect(crop: CropConfig, outputWidth: number, outputHeight: number): {
    x: number;
    y: number;
    width: number;
    height: number;
};

/**
 * Universal Transition Timing Algorithm
 * Applies a consistent easing curve across all transitions
 */
/**
 * Calculate transition progress using smooth ease-in-out curve.
 * Uses a cosine-based easing function that:
 * - Starts slow (ease-in)
 * - Accelerates through the middle
 * - Ends slow (ease-out)
 *
 * This provides natural, professional-looking transitions across the full duration.
 *
 * @param normalizedTime - Time within transition span (0 to 1)
 * @returns Progress value from 0 to 1
 */
declare function calculateTransitionProgress(normalizedTime: number): number;
/**
 * Coverage rect for wipe transitions during export (pixel-based).
 * Returns the region of the frame that should be filled with black.
 */
interface WipeCoverageRect {
    x: number;
    y: number;
    width: number;
    height: number;
}
/**
 * Calculate the black coverage region for wipe transitions during export.
 * @param transitionType the transition type
 * @param progress eased progress from 0 to 1
 * @param frameWidth video frame width in pixels
 * @param frameHeight video frame height in pixels
 * @returns coverage rect, or undefined for non-wipe transitions
 */
declare function calculateWipeCoverage(transitionType: string, progress: number, frameWidth: number, frameHeight: number): WipeCoverageRect | undefined;
/**
 * Visible rect for image reveal transitions during export (pixel-based).
 * Returns the visible portion of the overlay, relative to the overlay position.
 */
interface RevealRect {
    x: number;
    y: number;
    width: number;
    height: number;
}
/**
 * Calculate the visible region of an image overlay for reveal wipe export.
 * @param transitionType the transition type
 * @param progress eased progress from 0 to 1
 * @param overlayWidth overlay width in pixels
 * @param overlayHeight overlay height in pixels
 * @returns visible rect relative to the overlay's top-left, or undefined for non-wipe types
 */
declare function calculateRevealRect(transitionType: string, progress: number, overlayWidth: number, overlayHeight: number): RevealRect | undefined;
/**
 * calculate the visual scale factor for collapse/explode reveal transitions.
 * returns a scale factor in [0, 1] to be applied around the overlay center.
 *  - ExplodeIn: scale grows 0 → 1 across the start transition
 *  - ImplodeOut: scale shrinks 1 → 0 across the end transition
 *
 * @param transitionType the transition type
 * @param progress eased progress from 0 to 1
 * @returns scale factor in [0, 1], or undefined if not a scale-based transition
 */
declare function calculateRevealScale(transitionType: string, progress: number): number | undefined;

/**
 * returns the CSS clip-path string for the given morph shape,
 * or undefined if no shape is specified.
 */
declare function getMorphClipPath(shape: MorphShape | undefined): string | undefined;
/**
 * applies a morph clip path to an OffscreenCanvas 2D context and calls ctx.clip().
 * call ctx.save() before and ctx.restore() after drawing.
 * coordinates x/y/w/h are in canvas pixels (already offset if rotated context).
 */
declare function applyMorphClipToCanvas(ctx: OffscreenCanvasRenderingContext2D, x: number, y: number, w: number, h: number, shape: MorphShape): void;

/**
 * Generate a universally unique identifier (UUID v4).
 *
 * Uses `crypto.randomUUID()` when available (secure contexts) and falls back to
 * `crypto.getRandomValues()` for environments where the convenience API is not
 * exposed (e.g. HTTP origins on some browsers).
 */
declare function generateGuid(): string;

/** encode a Uint8Array to a base64 string */
declare function uint8ArrayToBase64(data: Uint8Array): string;
/** decode a base64 string to a Uint8Array */
declare function base64ToUint8Array(base64: string): Uint8Array;

/**
 * Parses a tint filter string like `TintRed-60` into its color and saturation
 * components. Returns null if the input is not a valid tint filter.
 */
declare function parseTintFilter(filter: string): {
    color: TintColor;
    saturation: number;
} | null;
/**
 * Parses a blur filter string like `Blur-75` into its intensity percentage.
 * Plain `Blur` (legacy) returns the default intensity. Returns null if the
 * input is not a blur filter.
 */
declare function parseBlurFilter(filter: string): number | null;
/**
 * Builds a CSS filter string from an array of `VideoFilterType` values.
 * Returns an empty string if the array is empty/undefined.
 */
declare function buildVideoFilterCss(filters: VideoFilterType[] | undefined): string;

/**
 * Audio analysis helpers that decode a file via `AudioContext` and report
 * duration / peak amplitude. Browser-only — these depend on `AudioContext`.
 */
/** Extracts the duration of an audio file in milliseconds. */
declare function getAudioDuration(file: File): Promise<number>;
/**
 * Analyses an audio file to extract its peak amplitude. Returns a value in
 * [0, 1]. Returns 0.7 as a fallback if decoding fails.
 */
declare function getAudioAmplitude(file: File): Promise<number>;
/** Extracts both duration (ms) and peak amplitude in a single call. */
declare function getAudioMetadata(file: File): Promise<{
    durationMs: number;
    amplitude: number;
}>;
/**
 * Analyzes a video file's audio track to extract its peak amplitude. Returns
 * null if the video has no audio or decoding fails.
 */
declare function getVideoAudioAmplitude(file: File): Promise<number | null>;

/**
 * Processing Logger Service
 *
 * Internal pub-sub used by the library to surface diagnostic messages and
 * progress updates. Host applications register their `LibraryLogger` via
 * `configure({ logger })` and the bridge forwards events to it.
 *
 * Direct subscription via onMessage/onProgress is retained for backwards
 * compatibility with code that wired up callbacks before the configure() API.
 */

interface ProgressInfo {
    percentage: number;
    frameProcessed: number;
    totalFrames: number;
    elapsedTimeMs: number;
    estimatedTimeRemainingMs: number;
}
type MessageType = 'log' | 'warn' | 'error' | 'debug';
interface ProcessingMessage {
    text: string;
    type: MessageType;
    timestamp: number;
}
type MessageCallback = (message: ProcessingMessage) => void;
type ProgressCallback = (progress: ProgressInfo) => void;
declare class ProcessingLogger {
    private messageCallbacks;
    private progressCallbacks;
    private abortController;
    private externalLogger;
    /**
     * Bridge to the host-supplied logger. Called by configure().
     */
    setExternalLogger(logger: LibraryLogger | undefined): void;
    /**
     * Register a callback to receive processing messages
     */
    onMessage(callback: MessageCallback): () => void;
    /**
     * Register a callback to receive progress updates
     */
    onProgress(callback: ProgressCallback): () => void;
    /**
     * Emit a message to all registered message callbacks
     * Call this method directly to log processing messages
     */
    emit(text: string, type?: MessageType): void;
    /**
     * Emit progress update to all registered progress callbacks
     */
    emitProgress(progress: ProgressInfo): void;
    /**
     * Create and return a new AbortController for processing
     */
    createAbortController(): AbortController;
    /**
     * Get the current abort controller
     */
    getAbortController(): AbortController | null;
    /**
     * Request abort of current processing
     */
    abort(): void;
    /**
     * Clear all registered callbacks and abort controller
     */
    clearCallbacks(): void;
}
declare const processingLogger: ProcessingLogger;

export { type AnyFileAsset, type AssetResolver, type AssetSize, type AudioChildItem, AudioDecoderService, AudioEncoderService, type AudioExportTrack, type AudioExtractionFromFileOptions, AudioExtractionMemoryBudgetError, type AudioExtractionOptions, AudioExtractionService, type AudioFileAsset, type AudioMediaItem, AudioMixer, AudioProcessor, BITRATE_PRESETS, type BitratePreset, type BleepChildItem, type BleepKind, type BlurShape, type ChromaKeyConfig, type ChromaKeyRegion, type CodecCapabilities, type EncodedFrame as CodecEncodedFrame, type CodecEncoderOptions, CodecService, type CompositedImage, type ConvertOverrides, type CropConfig, type CropSize, type DecodedFrame, type DecodedVideoFrame, type DemuxerFeatures, type EffectType, type EncodedFrame$1 as EncodedFrame, type EncodedFrameData, type EncoderConfig, type EncoderLatencyMode, type EncoderServiceConfig, type EstimateExportTimeForVideoOptions, type EstimateExportTimeOptions, type ExportResolution, type ExtractedAudio, FPS_PRESETS, type FileAsset, type FileAssetTrack, type FileAssetType, type FileBackedMediaItem, type FontResolver, type FrameChildItem, FrameCompositionService, FrameDecoder, FrameDecoderManager, FrameEncoder, type FrameExtractionOptions, type FrameProcessingOptions, type FrameProcessingProgress, FrameProcessor, type FrameProcessorConfig, H264_CODEC_FALLBACKS, type IVideoCodec, type IVideoDemuxer, type IVideoMuxer, type ImageFileAsset, type ImageMediaItem, type IsRemuxableOptions, type LibraryConfig, type LibraryLogger, type LibraryMessage, type LibraryMessageType, type LibraryProgressInfo, type LicenseInfo, type LicenseStatus, type LoadedAudio, MAX_CONTENT_ZINDEX, MAX_DROPPED_AUDIO_ZINDEX, MAX_VOLUME, MKVDemuxer, MOVDemuxer, type MP3Frame, type MP3Info, MP3Parser, MP4Demuxer, MP4Muxer, type MediaItem, type MediaItemBase, type MorphShape, type OutputFormatDecision, type OverlayBorder, type OverlayShadow, type OverlayStyleOptions, type PlayableFileAsset, type ProcessFramesResult, type ProgressCallback$1 as ProgressCallback, type ProjectData, type RawAudioBuffers, type RemuxOptions, type RemuxProgressCallback, type RemuxResult, type RemuxStrategy, type RenderedTextImage, type RequestedFrameRange, type RunExportOptions, type RunExportProgress, type RunExportResult, SPLIT_ID, STANDARD_LANDSCAPE_SIZES, type StreamingType, type TextEffectConfig, type TiledImage, type TimelineAudioMedia, type TimelineImageMedia, type TimelineItem, type TimelineVideoMedia, type TintColor, type TitleAnimationType, TitleCardRenderer, type TitleConfig, type TitleMediaItem, type TitleTextAlign, type TrackInfo, type TransitionChildItem, type TransitionType, VideoAnalyzer, type VideoAssetDetails, type VideoChildItem, type VideoCodecType, type VideoDetails, type VideoExportOptions, type VideoExportSegment, VideoExporter, type VideoFileAsset, type VideoFilterType, type VideoFrame$1 as VideoFrame, type VideoMediaItem, type VideoOverlayFrame, type VideoOverlayProvider, type VideoProcessingInfo, type VideoProcessingSourceFile, type VideoSegmentInfo, VideoTranscoder, VideolabComposer, type VideolabComposerEvent, type VideolabComposerEventKind, type VideolabComposerListener, type WatermarkOptions, WebMDemuxer, WebMMuxer, applyMorphClipToCanvas, awaitLicenseReady, base64ToUint8Array, bitmapToDataUrl, buildResolutionPresets, buildVideoFilterCss, calculateRevealRect, calculateRevealScale, calculateTransitionProgress, calculateWipeCoverage, checkTranscodingSupport, compositeAndEncodeFrame, compositeImagesOnFrame, computeCropDrawRect, configure, convertToAudioBuffer, createImageBitmapFromRGBA, createLoadingPlaceholder, decodeGifFrames, decodedFrameToDataUrl, detectOutputFormat, drawStyledOverlay, drawWatermark, estimateExportTime, estimateExportTimeForVideo, estimateProcessingTime, fileAssetToVideoDetails, formatAudioExtractionError, formatFps, generateGuid, getAssetResolver, getAudioAmplitude, getAudioDuration, getAudioMetadata, getCodecLabel, getDemuxerForFile, getEncoderCodec, getFileExtension, getFontResolver, getLicenseStatus, getLogger, getMorphClipPath, getOverlaysAtTime, getVideoAudioAmplitude, getWebCodecsCodec, hasAnyOverlays, hasOverlayStyle, hasSourceLengthConstraint, imageBitmapToRGBA, isEndTransition, isH264Codec, isH265Codec, isMp4Source, isRemuxCandidateSource, isRemuxable, isStartTransition, isWebMSource, mediaItemsToTiledImages, outputExtensionFor, parseBlurFilter, parseTintFilter, pickStandardCropSize, probeRemuxStrategy, processingLogger, remuxFile, renderTextEffectToImage, requiresReencode, resetWatermarkCache, resolveGifFrameIndex, runExport, uint8ArrayToBase64, validateLicense, videoDetailsToFileAsset };
