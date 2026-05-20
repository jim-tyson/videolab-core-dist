var Nt=Object.defineProperty;var Ht=(e,t,r)=>t in e?Nt(e,t,{enumerable:!0,configurable:!0,writable:!0,value:r}):e[t]=r;var y=(e,t,r)=>Ht(e,typeof t!="symbol"?t+"":t,r);(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const a of s)if(a.type==="childList")for(const o of a.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&i(o)}).observe(document,{childList:!0,subtree:!0});function r(s){const a={};return s.integrity&&(a.integrity=s.integrity),s.referrerPolicy&&(a.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?a.credentials="include":s.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function i(s){if(s.ep)return;s.ep=!0;const a=r(s);fetch(s.href,a)}})();function Ne(e){const t=e.replace(/-/g,"+").replace(/_/g,"/"),r=atob(t+"=".repeat((4-t.length%4)%4)),i=new Uint8Array(new ArrayBuffer(r.length));for(let s=0;r.length>s;s++)i[s]=r.charCodeAt(s);return i}function Wt(e,t){const r=e.toLowerCase(),i=t.toLowerCase().trim();if(!i)return!1;if(i.startsWith("*.")){const s=i.slice(2);return!!s&&(r===s||r.endsWith("."+s))}return r===i}async function _t(e){if(!e||typeof e!="string")return{licensed:!1,reason:"no license key supplied"};const t=await(async()=>{if(_e)return _e;try{const c=Ne(mi);return _e=await crypto.subtle.importKey("spki",c,{name:"ECDSA",namedCurve:"P-256"},!1,["verify"])}catch{return null}})();if(!t)return{licensed:!1,reason:"no public key embedded in build"};const r=e.indexOf(".");if(0>=r||r===e.length-1)return{licensed:!1,reason:"malformed license token"};const i=e.slice(0,r),s=e.slice(r+1);let a,o;try{a=Ne(s),o=Ne(i)}catch{return{licensed:!1,reason:"malformed license token"}}let n,d=!1;try{d=await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},t,a,(c=>{const h=new TextEncoder().encode(c),m=new Uint8Array(new ArrayBuffer(h.length));return m.set(h),m})(i))}catch{d=!1}if(!d)return{licensed:!1,reason:"invalid license signature"};try{const c=JSON.parse((l=o,new TextDecoder().decode(l)));if(typeof c.id!="string"||typeof c.licensee!="string"||typeof c.issued!="number")return{licensed:!1,reason:"malformed license payload"};let h;Array.isArray(c.audience)&&(h=c.audience.filter(m=>typeof m=="string"&&m.length>0),h.length===0&&(h=void 0)),n={id:c.id,licensee:c.licensee,issued:c.issued,expires:typeof c.expires=="number"?c.expires:void 0,audience:h}}catch{return{licensed:!1,reason:"malformed license payload"}}var l;if(n.expires!==void 0&&Date.now()>n.expires)return{licensed:!1,reason:"license expired",info:n};if(n.audience&&n.audience.length>0){const c=typeof location<"u"&&typeof location.hostname=="string"?location.hostname:"";if(!c||!((h,m)=>{for(const u of m)if(Wt(h,u))return!0;return!1})(c,n.audience))return{licensed:!1,reason:"audience mismatch",info:n}}return{licensed:!0,info:n}}function Kt(e){et={assetResolver:e.assetResolver??{},fontResolver:e.fontResolver??(t=>t),logger:e.logger},p.setExternalLogger(e.logger),Pt=e.licenseKey?_t(e.licenseKey).then(t=>{var r;return t.licensed?p.emit("Licensed to "+(((r=t.info)==null?void 0:r.licensee)??"unknown"),"log"):p.emit(`License invalid: ${t.reason??"unknown reason"} — running in unlicensed mode`,"warn"),t}):Promise.resolve($t)}function At(){return et.assetResolver}function Gt(){return et.fontResolver}function qt(){return Pt}async function dt(e,t,r){try{const i={codec:e,width:t,height:r,framerate:30,bitrate:25e5};let s=await VideoEncoder.isConfigSupported(i);if(s.supported)return e;if(e.toLowerCase().startsWith("vp9")||e==="vp9"){const a=["vp9","vp09.00.10.08","vp09.00.11.08","vp09.00.12.08","vp09.00.13.08","vp09.00.20.08","vp09.00.21.08","vp09.00.30.08","vp09.02.10.08"];for(const o of a){const n={...i,codec:o};if(s=await VideoEncoder.isConfigSupported(n),s.supported)return o!==e&&p.emit(`Using ${o} codec variant for encoding`,"debug"),o}}if(e.toLowerCase().startsWith("avc1")){const a=[e.toLowerCase(),...kt];for(const o of a){const n={...i,codec:o};if(s=await VideoEncoder.isConfigSupported(n),s.supported)return o!==e&&p.emit(`Using ${o} codec variant for encoding`,"debug"),o}}return null}catch(i){return p.emit(`Error checking codec ${e}: ${i instanceof Error?i.message:i+""}`,"error"),null}}function he(e,t){if(e.startsWith("avc1")||e.startsWith("hev1")||e.startsWith("hvc1")||e.startsWith("vp09")||e.startsWith("av01")||e==="vp8"||e==="vp9")return e;if(e==="V_VP8")return"vp8";if(e==="V_VP9")return"vp09.00.10.08";if(e==="V_AVC"||e==="V_MPEG4/ISO/AVC"){if(t&&t.length>=4){const r=t[2],i=t[3];return`avc1.${t[1].toString(16).padStart(2,"0")}${r.toString(16).padStart(2,"0")}${i.toString(16).padStart(2,"0")}`}return p.emit("H.264 codec detected but no parameters available, using baseline profile","debug"),"avc1.42001e"}if(e==="V_MPEGH/ISO/HEVC"||e==="V_MPEG-H/ISO/HEVC"){if(t&&t.length>=13){const r=t[1],i=r>>6&3,s=`hev1.${i===0?"":i+"."}${31&r}.6.${r>>5&1?"H":"L"}${t[12]}.B0`;return p.emit("H.265 codec string: "+s,"debug"),s}return p.emit("H.265 codec detected but no parameters available, using main profile","debug"),"hev1.1.6.L93.B0"}return p.emit("Unknown codec: "+e,"warn"),e}async function jt(e){const t=await e.arrayBuffer(),r=new ImageDecoder({data:t,type:"image/gif"});await r.tracks.ready;const i=r.tracks.selectedTrack;if(!i)throw r.close(),Error("No tracks found in GIF file");const s=i.frameCount;p.emit(`Extracting ${s} frames from animated GIF...`,"debug");const a=[];let o=0;for(let n=0;s>n;n++){const d=(await r.decode({frameIndex:n})).image,l=d.displayWidth,c=d.displayHeight,h=new OffscreenCanvas(l,c).getContext("2d");if(!h){d.close();continue}h.drawImage(d,0,0);const m=h.getImageData(0,0,l,c),u=(d.duration??1e5)/1e3;a.push({data:new Uint8Array(m.data),width:l,height:c,delayMs:u}),o+=u,d.close()}return r.close(),p.emit(`GIF extraction complete: ${a.length} frames, ${o}ms total duration`,"debug"),{frames:a,totalDurationMs:o}}function Yt(e,t,r){if(t.length===0)return 0;const i=e%r;let s=0;for(let a=0;t.length>a;a++)if(s+=t[a].delayMs,s>i)return a;return t.length-1}async function Xt(e,t,r){const i=t!==void 0&&r!==void 0&&t>0&&r>0;let s=e;if(i){const a=((o,n,d)=>{const l=o.match(/<svg\b[^>]*>/i);if(!l)return o;const c=l[0];let h=c;return h=/\swidth\s*=\s*(["'])[^"']*\1/i.test(h)?h.replace(/\swidth\s*=\s*(["'])[^"']*\1/i,` width="${n}"`):h.replace(/<svg\b/i,`<svg width="${n}"`),h=/\sheight\s*=\s*(["'])[^"']*\1/i.test(h)?h.replace(/\sheight\s*=\s*(["'])[^"']*\1/i,` height="${d}"`):h.replace(/<svg\b/i,`<svg height="${d}"`),o.replace(c,h)})(await e.text(),Math.round(t),Math.round(r));s=new Blob([a],{type:"image/svg+xml"})}return new Promise((a,o)=>{const n=URL.createObjectURL(s),d=new Image;d.onload=()=>{createImageBitmap(d,{resizeWidth:i?Math.round(t):d.naturalWidth||d.width||1920,resizeHeight:i?Math.round(r):d.naturalHeight||d.height||1080}).then(l=>{URL.revokeObjectURL(n),a(l)}).catch(l=>{URL.revokeObjectURL(n),o(l)})},d.onerror=()=>{URL.revokeObjectURL(n),o(Error("Failed to load SVG image"))},d.src=n})}async function Zt(e,t,r,i,s){const a=[];for(let o=0;e.length>o;o++){const n=e[o];if(n.type!=="image")continue;const d=s(n);if(d){if(n.blurShape){const l=n.width,c=n.height,h=n.x,m=n.y,u=n.startTimeMs,f=n.durationMs===-1?t:n.durationMs;a.push({data:new Uint8Array(0),width:0,height:0,startTimeMs:u,durationMs:f,x:h/100*r,y:m/100*i,overlayWidth:l/100*r,overlayHeight:c/100*i,zIndex:n.zIndex,rotation:n.rotation??0,blurShape:n.blurShape,blurIntensity:n.blurIntensity??10});continue}try{const l=await d.arrayBuffer(),c=new Blob([l],{type:d.type});let h,m;if(d.type==="image/gif")try{const P=await jt(d);P.frames.length>1&&(h=P.frames,m=P.totalDurationMs)}catch(P){const A=Ee(P);p.emit(`Failed to decode GIF frames for ${n.guid}, falling back to static: ${A}`,"warn")}const u=n.width/100*r,f=n.height/100*i,g=n.x/100*r,E=n.y/100*i,T=d.type==="image/svg+xml"?await Xt(c,Math.max(1,Math.round(u)),Math.max(1,Math.round(f))):await createImageBitmap(c),b=T.width,x=T.height,w=new OffscreenCanvas(b,x).getContext("2d");if(!w){p.emit("Failed to get canvas context for image conversion","error"),T.close();continue}w.drawImage(T,0,0);const v=w.getImageData(0,0,b,x),C=new Uint8Array(v.data);T.close(),a.push({data:C,width:b,height:x,startTimeMs:n.startTimeMs,durationMs:n.durationMs===-1?t:n.durationMs,x:g,y:E,overlayWidth:u,overlayHeight:f,zIndex:n.zIndex,rotation:n.rotation??0,isFullscreen:n.isFullscreen,isFrame:!1,morphShape:n.morphShape,fadeInDurationMs:n.fadeInDurationMs,fadeOutDurationMs:n.fadeOutDurationMs,startTransitionType:n.startTransitionType,endTransitionType:n.endTransitionType,blinkIntervalMs:n.blinkIntervalMs,gifFrames:h,gifTotalDurationMs:m})}catch(l){const c=Ee(l);p.emit(`Failed to convert media item ${n.guid} to TiledImage: ${c}`,"error")}}}return a}function Ee(e){return e instanceof Error?e.message:e+""}function Se(e){return!!e&&["h264High","h264Main"].includes(e)}function $e(e){return e==="h265"}function lt(e,t,r,i,s,a){if(e.beginPath(),a==="circle")e.arc(t+i/2,r+s/2,Math.min(i,s)/2,0,2*Math.PI);else{const o=Ci[a];if(!o||o.length===0)return;e.moveTo(t+o[0][0]*i,r+o[0][1]*s);for(let n=1;o.length>n;n++)e.lineTo(t+o[n][0]*i,r+o[n][1]*s);e.closePath()}e.clip()}async function Qt(e,t,r,i){const{opacity:s=ke.opacity,paddingRight:a=ke.paddingRight,paddingBottom:o=ke.paddingBottom,heightFraction:n=ke.heightFraction}={},d=await(async()=>{if(Ke)return Ke;if(ft)return null;ft=!0;const u=At().resolveWatermarkImage;if(!u)return p.emit("No watermark resolver configured; skipping watermark draw","warn"),null;let f;try{f=await u()}catch(g){return p.emit("Watermark resolver threw: "+g,"error"),null}if(!f)return null;try{const g=typeof f=="string"?await(await fetch(f)).blob():f;return Ke=await createImageBitmap(g)}catch(g){return p.emit("Failed to decode watermark image: "+g,"error"),null}})();if(!d)return;const l=Math.max(20,Math.round(r*n)),c=Math.round(l*(d.width/d.height)),h=t-c-a,m=r-l-o;e.save(),e.globalAlpha=s,e.globalCompositeOperation="source-over",e.drawImage(d,h,m,c,l),e.restore()}async function Me(e,t,r,i,s,a,o,n,d,l){const c=(h=r,m=i,De&&pt===h&&gt===m||(De=new OffscreenCanvas(h,m),pt=h,gt=m,ge=De.getContext("2d",{willReadFrequently:!0})),ge?(ge.setTransform(1,0,0,1,0,0),ge.globalAlpha=1,ge.globalCompositeOperation="source-over",ge.filter="none",{canvas:De,ctx:ge}):null);var h,m;if(!c)throw Error("Failed to get canvas 2D context");const{canvas:u,ctx:f}=c;f.clearRect(0,0,r,i),f.globalAlpha=1,f.globalCompositeOperation="source-over",s&&(f.filter=s);const g=t.some(v=>v.isFrame);let E=0,T=0,b=r,x=i;const w=d!==void 0&&1>d&&d>=0;if(w){const v=f.filter;f.filter="none",f.fillStyle="#000000",f.fillRect(0,0,r,i),f.filter=v,f.save();const C=r/2,P=i/2;f.translate(C,P),f.scale(d,d),f.translate(-C,-P)}if(e instanceof VideoFrame)throw Error("VideoFrame compositing not yet implemented. Please provide ImageBitmap.");if(g){f.fillStyle="#000000",f.fillRect(0,0,r,i);const v=30,C=v,P=Math.round(v*(r/i));E=P,T=C,b=r-2*P,x=i-2*C,f.drawImage(e,E,T,b,x)}else(d===void 0||d>0)&&f.drawImage(e,0,0,r,i);w&&f.restore(),s&&(f.filter="none");for(const v of t)if(!v.blinkIntervalMs||0>=v.blinkIntervalMs||a===void 0||Math.floor((a-v.startTimeMs)/v.blinkIntervalMs)%2!=1){if(v.blurShape){const C=2*(v.blurIntensity??10);f.save(),f.beginPath(),v.blurShape==="ellipse"?f.ellipse(v.xPx+v.widthPx/2,v.yPx+v.heightPx/2,v.widthPx/2,v.heightPx/2,0,0,2*Math.PI):f.rect(v.xPx,v.yPx,v.widthPx,v.heightPx),f.clip(),f.filter=`blur(${C}px)`,f.drawImage(e,E,T,b,x),f.filter="none",f.restore();continue}try{let C=v.data,P=v.width,A=v.height;if(v.gifFrames&&v.gifFrames.length>1&&v.gifTotalDurationMs&&a!==void 0){const R=Yt(a-v.startTimeMs,v.gifFrames,v.gifTotalDurationMs),U=v.gifFrames[R];C=U.data,P=U.width,A=U.height}const S=await Jt(C,P,A);if(f.globalAlpha=v.opacity!==void 0?v.opacity:1,f.globalCompositeOperation="source-over",v.revealScale!==void 0&&0>=v.revealScale){S.close();continue}if(v.isFullscreen&&v.width>0&&v.height>0){if(v.clipRect&&(0>=v.clipRect.width||0>=v.clipRect.height)){S.close();continue}f.fillStyle="#000000",f.fillRect(0,0,r,i);const R=v.width/v.height;let U,W;R>r/i?(U=r,W=r/R):(W=i,U=i*R);const G=(r-U)/2,Y=(i-W)/2,K=v.clipRect&&v.clipRect.width>0&&v.clipRect.height>0;if(K){f.save();const D=U/(v.overlayWidth??v.width),I=W/(v.overlayHeight??v.height);f.beginPath(),f.rect(G+v.clipRect.x*D,Y+v.clipRect.y*I,v.clipRect.width*D,v.clipRect.height*I),f.clip()}const B=v.revealScale!==void 0&&1>v.revealScale;if(B){f.save();const D=r/2,I=i/2;f.translate(D,I),f.scale(v.revealScale,v.revealScale),f.translate(-D,-I)}f.drawImage(S,G,Y,U,W),B&&f.restore(),K&&f.restore(),S.close();continue}const M=v.widthPx,$=v.heightPx,F=v.xPx,k=v.yPx;if(v.clipRect&&(0>=v.clipRect.width||0>=v.clipRect.height)){S.close();continue}const L=v.clipRect&&v.clipRect.width>0&&v.clipRect.height>0;if(L){f.save();const R=M/(v.overlayWidth??v.width),U=$/(v.overlayHeight??v.height);f.beginPath(),f.rect(F+v.clipRect.x*R,k+v.clipRect.y*U,v.clipRect.width*R,v.clipRect.height*U),f.clip()}const O=v.revealScale!==void 0&&1>v.revealScale;if(O){f.save();const R=F+M/2,U=k+$/2;f.translate(R,U),f.scale(v.revealScale,v.revealScale),f.translate(-R,-U)}v.rotation&&v.rotation!==0?(f.save(),f.translate(F+M/2,k+$/2),f.rotate(v.rotation*Math.PI/180),v.morphShape&&lt(f,-M/2,-$/2,M,$,v.morphShape),f.drawImage(S,-M/2,-$/2,M,$),f.restore()):v.morphShape?(f.save(),lt(f,F,k,M,$,v.morphShape),f.drawImage(S,F,k,M,$),f.restore()):f.drawImage(S,F,k,M,$),O&&f.restore(),L&&f.restore(),S.close()}catch(C){p.emit(`Failed to composite image at z-index ${v.zIndex}: ${C instanceof Error?C.message:C+""}`,"error")}}n!==!0||a===void 0||o===void 0||1e4>o||o-5e3>a||await Qt(f,r,i),l===!0&&((v,C,P)=>{v.save(),v.setTransform(1,0,0,1,0,0),v.globalAlpha=1,v.globalCompositeOperation="source-over",v.filter="none",v.textAlign="center",v.textBaseline="alphabetic";const A=.92*C;let S=Math.max(16,Math.round(.05*P));v.font=`bold ${S}px sans-serif`;let M=v.measureText(Ge).width;M>A&&(S=Math.max(12,Math.floor(S*(A/M))),v.font=`bold ${S}px sans-serif`);const $=C/2,F=P-Math.max(8,Math.round(.025*P));v.lineJoin="round",v.miterLimit=2,v.lineWidth=Math.max(2,Math.round(.18*S)),v.strokeStyle="rgba(0, 0, 0, 0.9)",v.strokeText(Ge,$,F),v.fillStyle="#ffeb1f",v.fillText(Ge,$,F),v.restore()})(f,r,i);try{return await createImageBitmap(u)}catch(v){throw p.emit("Failed to create ImageBitmap from canvas: "+(v instanceof Error?v.message:v+""),"error"),Error("Unable to convert OffscreenCanvas to ImageBitmap. Please ensure you are using a modern browser with OffscreenCanvas support.")}}async function Jt(e,t,r){const i=new ImageData(new Uint8ClampedArray(e),t,r);return createImageBitmap(i)}function ei(e){const t=(i=>{if(5>i.length)return null;let s=0,a=null;for(;i.length>=s+5;){const o=i[s]<<24|i[s+1]<<16|i[s+2]<<8|i[s+3];if(o===0||s+4+o>i.length)break;const n=i[s+4],d={forbidden_zero_bit:n>>7&1,nal_ref_idc:n>>5&3,nal_unit_type:31&n};if(d.nal_unit_type===1||d.nal_unit_type===5)return d;a||(a=d),s+=4+o}return a})(e.data);if(!t)return!0;const r=e.data.length;return!(t.nal_unit_type!==1&&t.nal_unit_type!==5||t.nal_unit_type===5&&5e3>r&&(p.emit(`Skipping abnormally small IDR keyframe at ${e.timestamp}ms (${r} bytes - likely pre-roll frame)`,"debug"),1))}function ct(e){const t=(i=>{if(6>i.length)return null;let s=0,a=null;for(;i.length>=s+6;){const o=i[s]<<24|i[s+1]<<16|i[s+2]<<8|i[s+3];if(o===0||s+4+o>i.length)break;const n=i[s+4],d=i[s+5],l={nal_unit_type:n>>1&63,nuh_layer_id:(1&n)<<5|d>>3&31,nuh_temporal_id_plus1:7&d};if(31>=l.nal_unit_type)return l;a||(a=l),s+=4+o}return a})(e.data);if(!t)return!0;if(t.nal_unit_type>=32)return!1;const r=e.data.length;return!(t.nal_unit_type===19||t.nal_unit_type===20)||r>=5e3||(p.emit(`Skipping abnormally small H.265 IDR keyframe at ${e.timestamp}ms (${r} bytes - likely pre-roll frame)`,"debug"),!1)}function Pe(e){return .5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,e)))}function ti(e,t,r,i){const s=e.replace(/In$|Out$/,""),a=e.endsWith("In");switch(s){case"WipeDown":return a?{x:0,y:Math.round(t*i),width:r,height:Math.round((1-t)*i)}:{x:0,y:0,width:r,height:Math.round(t*i)};case"WipeUp":return a?{x:0,y:0,width:r,height:Math.round((1-t)*i)}:{x:0,y:Math.round((1-t)*i),width:r,height:Math.round(t*i)};case"WipeLeft":return a?{x:Math.round(t*r),y:0,width:Math.round((1-t)*r),height:i}:{x:0,y:0,width:Math.round(t*r),height:i};case"WipeRight":return a?{x:0,y:0,width:Math.round((1-t)*r),height:i}:{x:Math.round((1-t)*r),y:0,width:Math.round(t*r),height:i};default:return}}function ht(e,t,r,i){const s=e.replace(/In$|Out$/,"");if(e.endsWith("In"))switch(s){case"WipeDown":return{x:0,y:0,width:r,height:Math.round(t*i)};case"WipeUp":return{x:0,y:Math.round((1-t)*i),width:r,height:Math.round(t*i)};case"WipeRight":return{x:0,y:0,width:Math.round(t*r),height:i};case"WipeLeft":return{x:Math.round((1-t)*r),y:0,width:Math.round(t*r),height:i};default:return}else switch(s){case"WipeDown":return{x:0,y:Math.round(t*i),width:r,height:Math.round((1-t)*i)};case"WipeUp":return{x:0,y:0,width:r,height:Math.round((1-t)*i)};case"WipeRight":return{x:Math.round(t*r),y:0,width:Math.round((1-t)*r),height:i};case"WipeLeft":return{x:0,y:0,width:Math.round((1-t)*r),height:i};default:return}}function He(e,t){return e==="ExplodeIn"?Math.max(0,Math.min(1,t)):e==="ImplodeOut"?Math.max(0,Math.min(1,1-t)):void 0}function ii(e,t){return e.filter(r=>r.type==="image"&&t>=r.startTimeMs&&r.startTimeMs+r.durationMs>t)}function ri(e){return e.some(t=>t.type==="image")}function Je(e,t){var s,a;if(e.length===0)return{containerFormat:"mp4",targetCodec:"V_MPEG4/ISO/AVC",reason:"default (no segments)"};if(e.length>1)return{containerFormat:"mp4",targetCodec:"V_MPEG4/ISO/AVC",reason:"multi-segment export (always MP4)"};const r=e[0],i=(a=(s=r.videoSource.name.match(/\.([^.]+)$/))==null?void 0:s[1])==null?void 0:a.toLowerCase();if(i==="webm"||i==="mkv"){const o=r.trimStartMs>0,n=(r.speed??1)!==1,d=!!t&&((l,c)=>{const h=l.startTimeMs+l.durationMs,m=(u,f)=>h>u&&u+f>l.startTimeMs;return c.some(u=>u.type==="image"?m(u.startTimeMs,u.durationMs):!(u.type!=="video"&&u.type!=="title"||!u.items)&&u.items.some(f=>(f.type==="transition"||f.type==="frame")&&m(f.startTimeMs,f.durationMs)))})(r,t);return o||d||n||r.isReversed===!0?{containerFormat:"mp4",targetCodec:"V_MPEG4/ISO/AVC",reason:"single WebM with transcoding (overlays, left-trim, speed, or reverse → MP4 for reliability)"}:i==="mkv"?{containerFormat:"mp4",targetCodec:"V_MPEG4/ISO/AVC",reason:"single MKV segment (MKV may contain H.264 → MP4 for safety)"}:{containerFormat:"webm",targetCodec:"V_VP9",reason:"single WebM segment (passthrough)"}}return{containerFormat:"mp4",targetCodec:"V_MPEG4/ISO/AVC",reason:"single MP4 segment or other format"}}function We(e){const t=e.toLowerCase();return t.includes("avc")||t.includes("h264")||t.includes("h.264")?"h264":t.includes("hevc")||t.includes("h265")||t.includes("h.265")||t.includes("hev1")||t.includes("hvc1")?"h265":t.includes("vp9")||t.includes("vp09")?"vp9":t.includes("vp8")?"vp8":t}function si(e){return e.endsWith("In")}function te(){if(typeof crypto.randomUUID=="function")return crypto.randomUUID();const e=new Uint8Array(16);crypto.getRandomValues(e),e[6]=15&e[6]|64,e[8]=63&e[8]|128;const t=Array.from(e,r=>r.toString(16).padStart(2,"0")).join("");return t.slice(0,8)+"-"+t.slice(8,12)+"-"+t.slice(12,16)+"-"+t.slice(16,20)+"-"+t.slice(20)}function xe(e){let t="";for(let r=0;e.length>r;r++)t+=String.fromCharCode(e[r]);return btoa(t)}function Fe(e){const t=atob(e),r=new Uint8Array(t.length);for(let i=0;t.length>i;i++)r[i]=t.charCodeAt(i);return r}function ai(e){const t=e.match(/^Tint(Red|Blue|Green)-(\d+)$/);return t?{color:t[1],saturation:parseInt(t[2],10)}:null}function oi(e){if(e==="Blur")return Ii;const t=e.match(/^Blur-(\d+)$/);return t?parseInt(t[1],10):null}function ni(e){return e&&e.length!==0?e.map(t=>{const r=ai(t);if(r)return((s,a)=>{if(a===0)return"";const o=a/100,n=Di[s],d=1+9*o;return`sepia(${o.toFixed(2)}) saturate(${d.toFixed(2)}) hue-rotate(${n}deg)`})(r.color,r.saturation);const i=oi(t);return i!==null?`blur(${(i/100*10).toFixed(1)}px)`:ki[t]??""}).filter(Boolean).join(" "):""}function di(e){const t={...e};return t.codecPrivate instanceof Uint8Array&&(t.codecPrivate64=xe(t.codecPrivate),delete t.codecPrivate),t.codecState instanceof Uint8Array&&(t.codecState64=xe(t.codecState),delete t.codecState),t}function li(e){e.codecPrivate64&&(e.codecPrivate=Fe(e.codecPrivate64)),e.audioCodecPrivate64&&(e.audioCodecPrivate=Fe(e.audioCodecPrivate64)),e.audioCodecState64&&(e.audioCodecState=Fe(e.audioCodecState64))}function ci(e){for(const t of e)t.codecPrivate64&&(t.codecPrivate=Fe(t.codecPrivate64)),t.codecState64&&(t.codecState=Fe(t.codecState64))}function mt(e,t,r,i,s,a){const o=(s.tracks??[]).map(n=>({number:n.number,type:n.type,codec:n.codec,codecPrivate:n.codecPrivate,codecPrivate64:n.codecPrivate64,codecState:n.codecState,codecState64:n.codecState64,name:n.name,timescale:n.timescale,width:n.videoWidth,height:n.videoHeight,displayWidth:n.videoDisplayWidth,displayHeight:n.videoDisplayHeight,frameRate:n.videoFrameRate,bitrate:n.videoBitrate,rotation:n.videoRotation,channels:n.audioChannels,sampleRate:n.audioSampleRate,audioBitrate:n.audioBitrate}));return{guid:e,fileName:t,fileSize:r,type:"video",mimeType:i,size:{width:s.videoWidth??0,height:s.videoHeight??0},maxDurationMs:s.duration,codec:s.videoCodec??"",tracks:o,details:{timecodeScale:s.timecodeScale,codecPrivate:s.videoCodecPrivate,codecPrivate64:s.videoCodecPrivate64,frameRate:s.videoFrameRate,displayWidth:s.videoDisplayWidth,displayHeight:s.videoDisplayHeight,rotation:s.videoRotation,bitrate:s.videoBitrate,audioCodec:s.audioCodec,audioCodecPrivate:s.audioCodecPrivate,audioCodecPrivate64:s.audioCodecPrivate64,audioCodecState:s.audioCodecState,audioCodecState64:s.audioCodecState64,audioChannels:s.audioChannels,audioSampleRate:s.audioSampleRate,audioBitrate:s.audioBitrate},file:a}}function hi(e){return{fileName:e.fileName,fileSize:e.fileSize,duration:e.maxDurationMs,timecodeScale:e.details.timecodeScale,videoCodec:e.codec,videoCodecPrivate:e.details.codecPrivate,videoCodecPrivate64:e.details.codecPrivate64,videoWidth:e.size.width,videoHeight:e.size.height,videoFrameRate:e.details.frameRate,videoDisplayWidth:e.details.displayWidth,videoDisplayHeight:e.details.displayHeight,videoRotation:e.details.rotation,videoBitrate:e.details.bitrate,audioCodec:e.details.audioCodec,audioCodecPrivate:e.details.audioCodecPrivate,audioCodecPrivate64:e.details.audioCodecPrivate64,audioCodecState:e.details.audioCodecState,audioCodecState64:e.details.audioCodecState64,audioChannels:e.details.audioChannels,audioSampleRate:e.details.audioSampleRate,audioBitrate:e.details.audioBitrate,tracks:e.tracks.map(t=>({number:t.number,type:t.type,codec:t.codec,codecPrivate:t.codecPrivate,codecPrivate64:t.codecPrivate64,codecState:t.codecState,codecState64:t.codecState64,name:t.name,timescale:t.timescale,videoWidth:t.width,videoHeight:t.height,videoDisplayWidth:t.displayWidth,videoDisplayHeight:t.displayHeight,videoFrameRate:t.frameRate,videoBitrate:t.bitrate,videoRotation:t.rotation,audioChannels:t.channels,audioSampleRate:t.sampleRate,audioBitrate:t.audioBitrate}))}}var p=new class{constructor(){y(this,"messageCallbacks",[]);y(this,"progressCallbacks",[]);y(this,"abortController",null);y(this,"externalLogger")}setExternalLogger(e){this.externalLogger=e}onMessage(e){return this.messageCallbacks.push(e),()=>{this.messageCallbacks=this.messageCallbacks.filter(t=>t!==e)}}onProgress(e){return this.progressCallbacks.push(e),()=>{this.progressCallbacks=this.progressCallbacks.filter(t=>t!==e)}}emit(e,t="log"){var i;const r={text:e,type:t,timestamp:Date.now()};if((i=this.externalLogger)!=null&&i.message)try{this.externalLogger.message(r)}catch{}for(const s of this.messageCallbacks)try{s(r)}catch{}}emitProgress(e){var t;if((t=this.externalLogger)!=null&&t.progress)try{this.externalLogger.progress({percentage:e.percentage,frameProcessed:e.frameProcessed,totalFrames:e.totalFrames,elapsedTimeMs:e.elapsedTimeMs,estimatedTimeRemainingMs:e.estimatedTimeRemainingMs})}catch{}for(const r of this.progressCallbacks)try{r(e)}catch{}}createAbortController(){return this.abortController=new AbortController,this.abortController}getAbortController(){return this.abortController}abort(){this.abortController&&this.abortController.abort()}clearCallbacks(){this.messageCallbacks=[],this.progressCallbacks=[],this.abortController=null}},mi="MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEtagJ/GxfAd5iOhKNnmQSvM9A7uEErRk82v1+SWk1CElo4D3UhUWs2JEZvxzLFS4JnAaZns6kiPZjrWh4NVLTrw==",_e=null,et={assetResolver:{},fontResolver(e){return e}},$t={licensed:!1,reason:"no license key configured"},Pt=Promise.resolve($t),kt=["avc1.640034","avc1.640033","avc1.640032","avc1.64002a","avc1.640029","avc1.640028","avc1.64001e","avc1.4d4029","avc1.4d4020","avc1.4d401f","avc1.4d401e","avc1.42c01e","avc1.42e01e","avc1.42001e"],Dt=class{constructor(e){y(this,"byteLength");y(this,"file");y(this,"ranges",[]);this.file=e,this.byteLength=e.size}async loadRange(e,t){if(0>=t)return;const r=Math.min(e+t,this.byteLength);if(e>=r||this.findRangeContaining(e,r-e))return;let i=e,s=r;const a=[];for(const d of this.ranges){const l=d.offset+d.length;l>e&&r>d.offset?(i>d.offset&&(i=d.offset),l>s&&(s=l)):a.push(d)}const o=await this.file.slice(i,s).arrayBuffer(),n=new Uint8Array(o);this.ranges=a,this.insertRange({offset:i,length:n.byteLength,bytes:n,view:new DataView(o)})}async readBytes(e,t){if(0>=t)return new Uint8Array(0);const r=Math.min(e+t,this.byteLength);if(e>=r)return new Uint8Array(0);const i=await this.file.slice(e,r).arrayBuffer();return new Uint8Array(i)}unloadRange(e,t){if(0>=t)return;const r=e+t;this.ranges=this.ranges.filter(i=>e>=i.offset+i.length||i.offset>=r)}isLoaded(e,t){return this.findUncoveredSubRanges(e,e+t).length===0}getUint8(e){const t=this.requireRange(e,1);return t.view.getUint8(e-t.offset)}getUint16(e,t=!1){const r=this.requireRange(e,2);return r.view.getUint16(e-r.offset,t)}getUint32(e,t=!1){const r=this.requireRange(e,4);return r.view.getUint32(e-r.offset,t)}getInt16(e,t=!1){const r=this.requireRange(e,2);return r.view.getInt16(e-r.offset,t)}getInt32(e,t=!1){const r=this.requireRange(e,4);return r.view.getInt32(e-r.offset,t)}getFloat32(e,t=!1){const r=this.requireRange(e,4);return r.view.getFloat32(e-r.offset,t)}getFloat64(e,t=!1){const r=this.requireRange(e,8);return r.view.getFloat64(e-r.offset,t)}getBytes(e,t){if(0>=t)return new Uint8Array(0);const r=this.requireRange(e,t),i=e-r.offset;return r.bytes.subarray(i,i+t)}clear(){this.ranges=[]}requireRange(e,t){if(0>e||e+t>this.byteLength)throw new RangeError(`SparseBuffer access out of bounds: offset=${e}, length=${t}, byteLength=${this.byteLength}`);const r=this.findRangeContaining(e,t);if(!r)throw this.ranges.map(i=>`[${i.offset}, ${i.offset+i.length})`).join(" "),Error(`SparseBuffer range not loaded: offset=${e}, length=${t}`);return r}findRangeContaining(e,t){const r=e+t;let i=0,s=this.ranges.length-1;for(;s>=i;){const a=i+s>>1,o=this.ranges[a];if(o.offset>e)s=a-1;else{if(o.offset+o.length>e)return r>o.offset+o.length?null:o;i=a+1}}return null}findUncoveredSubRanges(e,t){const r=[];let i=e;for(const s of this.ranges){if(i>=t)break;const a=s.offset+s.length;a>i&&(s.offset>i&&r.push({start:i,end:Math.min(s.offset,t)}),i=Math.max(i,a))}return t>i&&r.push({start:i,end:t}),r}insertRange(e){let t=0;for(;this.ranges.length>t&&e.offset>this.ranges[t].offset;)t++;this.ranges.splice(t,0,e)}},Te=class{constructor(e){y(this,"file");y(this,"view",null);y(this,"loadPromise",null);y(this,"clusters",[]);y(this,"details",null);y(this,"vorbisCodecPrivateNeedsReconstruction",!1);y(this,"vorbisCodecPrivateCache",null);y(this,"cachedAllVideoFrames",null);y(this,"cachedVideoFrameIndices",new Map);this.file=e}async getDetails(){if(this.details)return this.details;if(await this.loadFile(),!this.view)throw Error("Failed to load file");if(4>this.view.byteLength||this.view.getUint32(0,!1)!==440786851)throw Error("File is not a valid WebM file");const e={fileName:this.file.name,fileSize:this.file.size,duration:0,timecodeScale:1e6,tracks:[]};let t=0;const r=Math.min(this.view.byteLength,1e6);let i=!1;for(;r>t;){if(this.view.byteLength-t>=4&&this.view.getUint8(t)===24&&this.view.getUint8(t+1)===83&&this.view.getUint8(t+2)===128&&this.view.getUint8(t+3)===103){i=!0;break}t++}if(!i)throw Error("Could not find Segment element in WebM file");if(t+=4,t>=this.view.byteLength)throw Error("Unexpected end of file while parsing Segment");const s=this.parseElementSize(t),a=1024>s.value||s.value>this.view.byteLength?this.view.byteLength-t-s.size:s.value;t+=s.size;const o=Math.min(t+a,this.view.byteLength);let n=!1,d=!1;for(;o>t&&(!n||!d)&&this.view.byteLength>t;){const{id:l,size:c}=this.parseVarInt(t);if(c.size===0||(t+=c.size,t>=this.view.byteLength))break;const h=this.parseElementSize(t),m=h.value,u=h.size;if(u===0||(t+=u,t+m>this.view.byteLength))break;if(l===357149030){const f=this.parseInfo(t,m);e.duration=f.duration,e.timecodeScale=f.timecodeScale,n=!0}else if(l===357148964){const f=this.parseInfo(t,m);e.duration=f.duration,e.timecodeScale=f.timecodeScale,n=!0}else if(l===374648427){const f=this.parseTracks(t,m);e.tracks=f.trackList,f.trackList.forEach(g=>{g.type==="video"?(e.videoCodec=g.codec,e.videoCodecPrivate=g.codecPrivate,e.videoWidth=g.videoWidth,e.videoHeight=g.videoHeight,e.videoFrameRate=g.videoFrameRate,e.videoDisplayWidth=g.videoDisplayWidth,e.videoDisplayHeight=g.videoDisplayHeight,e.videoBitrate=g.videoBitrate):g.type==="audio"&&(e.audioCodec=g.codec,e.audioCodecPrivate=g.codecPrivate,e.audioCodecState=g.codecState,e.audioChannels=g.audioChannels,e.audioSampleRate=g.audioSampleRate,e.audioBitrate=g.audioBitrate)}),d=!0}t+=m}if(e.duration&&e.duration>0){const l=8*e.fileSize/(e.duration/1e3);e.videoCodec&&!e.videoBitrate&&(e.videoBitrate=l),e.audioCodec&&!e.audioBitrate&&(e.audioBitrate=.1*l)}return this.vorbisCodecPrivateNeedsReconstruction=e.audioCodec==="A_VORBIS",this.details=e,e}async getTotalVideoFrameCount(e){return this.cachedAllVideoFrames!==null?this.cachedAllVideoFrames.length:(await this.extractAllVideoFrames(e),(this.cachedAllVideoFrames??[]).length)}async extractAllVideoFrames(e){if(this.cachedAllVideoFrames!==null)return;if(await this.loadFile(),!this.view)throw Error("Failed to load file");const t=(await this.getDetails()).tracks.find(a=>a.type==="video");if(!t)throw Error("No video track found in WebM file");const r=t.number,i=[];for(let a=0;this.clusters.length>a;a++){const o=this.clusters[a];try{await this.view.loadRange(o.contentOffset,o.contentSize);const n=this.parseCluster(o.contentOffset,o.contentSize);this.view.unloadRange(o.contentOffset,o.contentSize);const d=n.filter(l=>l.trackNumber===r);i.push(...d)}catch(n){throw n}e&&e((a+1)/Math.max(this.clusters.length,1)*100)}const s=t.codec??"";s==="V_MPEG4/ISO/AVC"||s==="V_AVC"||i.sort((a,o)=>a.timestamp-o.timestamp),this.cachedAllVideoFrames=i,this.cachedVideoFrameIndices.clear();for(let a=0;i.length>a;a++)this.cachedVideoFrameIndices.set(a,a)}async getVideoFrames(e={}){if(this.cachedAllVideoFrames===null&&await this.extractAllVideoFrames(e.onProgress),!this.cachedAllVideoFrames||this.cachedAllVideoFrames.length===0)throw Error("No video frames found");const t=e.maxFrames??100,r=e.onlyKeyframes??!1,i=this.cachedAllVideoFrames;let s=0;if(e.startTimestamp!==void 0){const m=e.startTimestamp;let u=-1;for(let f=0;i.length>f;f++){const g=i[f];if(g.timestamp>=0&&(!r||g.isKeyFrame)&&g.timestamp>=m){u=f;break}}if(0>u){for(let f=0;i.length>f;f++)if(i[f].timestamp>=0){s=f;break}}else s=u}const a=i.map((m,u)=>({frame:m,originalIndex:u})),o=a.map(m=>m.frame);let n=s;if(10>=t&&o[s]&&o[s].isDisplayable===!1){for(let m=s;Math.min(s+3,o.length)>m;m++)if(o[m]&&o[m].isDisplayable!==!1){n=m;break}}let d=Math.min(n,o.length-1);for(let m=d-1;m>=Math.max(0,d-100);m--)if(m>=0&&o.length>m&&o[m]&&o[m].isKeyFrame){d=m;break}if(o[d]&&!o[d].isKeyFrame){for(let m=0;o.length>m;m++)if(o[m]&&o[m].isKeyFrame){d=m;break}}const l=o.slice(d,Math.min(Math.min(n+t,o.length)+10,o.length));for(let m=0;l.length>m;m++){const u=d+m;a.length>u&&(l[m].originalFrameIndex=a[u].originalIndex)}const c=n-d;l.length>0&&(l[0].requestedRange={start:c,end:Math.min(c+t,l.length)});let h=r?l.filter(m=>m.isKeyFrame):l;return h=h.filter(m=>m.timestamp>=0),h}async getAudioFrames(e={}){var o;if(await this.loadFile(),!this.view)throw Error("Failed to load file");const t=(await this.getDetails()).tracks.find(n=>n.type==="audio");if(!t)throw Error("No audio track found in WebM file");const r=t.number,i=[],{maxFrames:s=100,onProgress:a}=e;for(let n=0;this.clusters.length>n&&s>i.length;n++){const d=this.clusters[n];await this.view.loadRange(d.contentOffset,d.contentSize);const l=this.parseCluster(d.contentOffset,d.contentSize);this.view.unloadRange(d.contentOffset,d.contentSize);const c=l.filter(h=>h.trackNumber===r);i.push(...c.slice(0,s-i.length)),a&&a((n+1)/Math.max(this.clusters.length,1)*100)}if(this.vorbisCodecPrivateNeedsReconstruction&&i.length>=3&&!this.vorbisCodecPrivateCache&&(!((o=this.details)!=null&&o.audioCodecState)||1e3>=this.details.audioCodecState.byteLength)){const n=i.slice(0,3),d=[];for(const m of n)d.push(m.data);const l=d.reduce((m,u)=>m+u.byteLength,0),c=new Uint8Array(l);let h=0;for(const m of d)c.set(m,h),h+=m.byteLength;this.vorbisCodecPrivateCache=c,this.details&&(this.details.audioCodecPrivate=c)}return i.sort((n,d)=>n.timestamp-d.timestamp),i}async loadFile(){return this.loadPromise||(this.loadPromise=(async()=>{this.view=new Dt(this.file),await this.loadMetadataAndIndexClusters()})()),this.loadPromise}async loadMetadataAndIndexClusters(){if(!this.view)return;const e=this.file.size;await this.view.loadRange(0,Math.min(4096,e));let t=0;const r=Math.min(e,1e6);let i=!1;for(;r>=t+4;){if(this.view.isLoaded(t,4)||await this.view.loadRange(t,Math.min(4096,e-t)),this.view.getUint8(t)===24&&this.view.getUint8(t+1)===83&&this.view.getUint8(t+2)===128&&this.view.getUint8(t+3)===103){i=!0;break}t++}if(!i)return;t+=4,this.view.isLoaded(t,Math.min(16,e-t))||await this.view.loadRange(t,Math.min(16,e-t));const s=this.parseElementSize(t);t+=s.size;const a=t+(1024>s.value||s.value>e?e-t:s.value);for(;a>t;){const o=Math.min(16,a-t);if(2>o)break;this.view.isLoaded(t,o)||await this.view.loadRange(t,o);const{id:n,size:d}=this.parseVarInt(t);if(d.size===0)break;const l=t+d.size,c=this.parseElementSize(l);if(c.size===0)break;const h=l+c.size;let m=c.value;m===-1&&(m=n===524531317?await this.scanForwardForNextCluster(h,a)-h:a-h),h+m>a&&(m=a-h);const u=h+m;n===524531317?this.clusters.push({contentOffset:h,contentSize:m}):await this.view.loadRange(t,u-t),t=u}}async scanForwardForNextCluster(e,t){let r=e;for(;t>=r+4;){const i=Math.min(65536,t-r),s=await this.view.readBytes(r,i),a=s.byteLength-3;for(let o=0;a>o;o++)if(s[o]===31&&s[o+1]===67&&s[o+2]===182&&s[o+3]===117)return r+o;if(4>=s.byteLength)break;r+=s.byteLength-3}return t}parseCluster(e,t){if(!this.view)return[];const r=[],i=e+t;let s=e,a=0;for(;i>s&&this.view.byteLength>s;){const{id:o,size:n}=this.parseVarInt(s);if(n.size===0||(s+=n.size,s>=this.view.byteLength))break;const d=this.parseElementSize(s),l=d.value,c=d.size;if(c===0||(s+=c,l!==-1&&s+l>i)||l!==-1&&s+l>this.view.byteLength)break;if(o===231)a=this.readUint(s,l);else if(o===163){const h=this.parseSimpleBlock(s,l,a);h&&r.push(h)}else if(o===160){const h=this.parseBlockGroup(s,l,a);h&&r.push(h)}l!==-1?s+=l:s=i}return r}parseSimpleBlock(e,t,r){if(!this.view||4>t)return null;const i=127&this.view.getUint8(e);let s=1;const a=this.view.getInt16(e+s,!1);s+=2;const o=this.view.getUint8(e+s);s+=1;const n=!!(128&o),d=t-s;if(0>=d)return null;const l=this.view.getBytes(e+s,d);return{trackNumber:i,timestamp:r+a,isKeyFrame:n,isDisplayable:!0,data:new Uint8Array(l),duration:0}}parseBlockGroup(e,t,r){if(!this.view)return null;const i=e+t;let s=e,a=null,o=0;for(;i>s&&this.view.byteLength>s;){const{id:n,size:d}=this.parseVarInt(s);if(d.size===0||(s+=d.size,s>=this.view.byteLength))break;const l=this.parseElementSize(s),c=l.value,h=l.size;if(h===0||(s+=h,s+c>this.view.byteLength))break;n===160?a=this.parseSimpleBlock(s,c,r):n===155&&(o=this.readInt(s,c)),s+=c}return a&&(a.duration=o),a}parseVarInt(e){if(!this.view)return{id:0,value:0,size:{size:0,value:0}};if(0>e||e>=this.view.byteLength)return{id:0,value:0,size:{size:0,value:0}};const t=this.view.getUint8(e);let r=1;r=t===255?1:128>t?64>t?32>t?4:3:2:1,e+r>this.view.byteLength&&(r=Math.min(r,this.view.byteLength-e));let i=0;for(let s=0;r>s;s++)this.view.byteLength>e+s&&(i=i<<8|this.view.getUint8(e+s));return{id:i,value:i,size:{size:r,value:i}}}parseElementSize(e){if(!this.view)return{value:0,size:0};if(0>e||e>=this.view.byteLength)return{value:0,size:0};const t=this.view.getUint8(e);if(t===255)return{value:-1,size:1};let r=1,i=0;128&t?(r=1,i=127):64&t?(r=2,i=63):32&t?(r=3,i=31):16&t?(r=4,i=15):8&t?(r=5,i=7):4&t?(r=6,i=3):2&t?(r=7,i=1):(r=8,i=0),e+r>this.view.byteLength&&(r=this.view.byteLength-e);let s=t&i;for(let a=1;r>a;a++)this.view.byteLength>e+a&&(s=s<<8|this.view.getUint8(e+a));return{value:s,size:r}}parseInfo(e,t){if(!this.view)return{timecodeScale:1e6,duration:0};const r=e+t;let i=e;const s={timecodeScale:1e6,duration:0};for(;r>i&&this.view.byteLength>i;){const{id:a,size:o}=this.parseVarInt(i);if(o.size===0||(i+=o.size,i>=this.view.byteLength))break;const n=this.parseElementSize(i),d=n.value,l=n.size;if(l===0)break;i+=l,a===2807729?s.timecodeScale=this.readUint(i,d):a===17545&&(s.duration=this.readFloat(i,d)),i+=d}return s}parseTracks(e,t){if(!this.view)return{trackList:[]};const r=e+t;let i=e;const s=[];for(;r>i&&this.view.byteLength>i;){const{id:a,size:o}=this.parseVarInt(i);if(o.size===0||(i+=o.size,i>=this.view.byteLength))break;const n=this.parseElementSize(i),d=n.value,l=n.size;if(l===0)break;if(i+=l,a===174){const c=this.parseTrackEntry(i,d);c&&s.push(c)}i+=d}return{trackList:s}}parseTrackEntry(e,t){if(!this.view)return null;const r=e+t;let i=e;const s={},a=[];for(;r>i&&this.view.byteLength>i;){const{id:o,size:n}=this.parseVarInt(i);if(n.size===0||(i+=n.size,i>=this.view.byteLength))break;const d=this.parseElementSize(i),l=d.value,c=d.size;if(c===0)break;if(i+=c,a.push("0x"+o.toString(16).padStart(6,"0")),a.push("0x"+o.toString(16).padStart(6,"0")),o===215)s.number=this.readUint(i,l);else if(o===131){const h=this.readUint(i,l);s.type=h===1?"video":h===2?"audio":"unknown"}else if(o===134)s.codec=this.readString(i,l);else if(o===21358)s.name=this.readString(i,l);else if(o===224){const h=this.parseVideoSettings(i,l);s.videoWidth=h.width,s.videoHeight=h.height,s.videoFrameRate=h.frameRate,s.videoDisplayWidth=h.displayWidth,s.videoDisplayHeight=h.displayHeight}else if(o===225){const h=this.parseAudioSettings(i,l);s.audioChannels=h.channels,s.audioSampleRate=h.sampleRate}else if(o===232){const h=this.readUint(i,l);h>0&&(s.videoFrameRate=1e9/h)}else if(o===2352003){const h=this.readUint(i,l);h>0&&!s.videoFrameRate&&(s.videoFrameRate=1e9/h)}else if(o===25506||o===2459272){const h=new Uint8Array(this.view.getBytes(i,l));(s.type==="video"||l>10)&&(s.codecPrivate=h)}else if(o===162||o===2459272&&s.type==="audio"){const h=new Uint8Array(this.view.getBytes(i,l));s.type==="audio"&&(s.codecState=h,s.codecPrivate||(s.codecPrivate=h))}i+=l}return s.number&&s.type?s:null}parseVideoSettings(e,t){if(!this.view)return{width:0,height:0,frameRate:0,displayWidth:0,displayHeight:0,bitrate:0};const r=e+t;let i=e;const s={width:0,height:0,frameRate:0,displayWidth:0,displayHeight:0,bitrate:0};for(;r>i&&this.view.byteLength>i;){const{id:a,size:o}=this.parseVarInt(i);if(o.size===0||(i+=o.size,i>=this.view.byteLength))break;const n=this.parseElementSize(i),d=n.value,l=n.size;if(l===0)break;i+=l,a===176?s.width=this.readUint(i,d):a===186?s.height=this.readUint(i,d):a===2327523?s.frameRate=this.readFloat(i,d):a===21680?s.displayWidth=this.readUint(i,d):a===21690&&(s.displayHeight=this.readUint(i,d)),i+=d}return s}parseAudioSettings(e,t){if(!this.view)return{channels:1,sampleRate:0,bitrate:0};const r=e+t;let i=e;const s={channels:1,sampleRate:8e3,bitrate:0};for(;r>i&&this.view.byteLength>i;){const{id:a,size:o}=this.parseVarInt(i);if(o.size===0||(i+=o.size,i>=this.view.byteLength))break;const n=this.parseElementSize(i),d=n.value,l=n.size;if(l===0)break;i+=l,a===159?s.channels=this.readUint(i,d):a===181||a===30901?s.sampleRate=Math.round(this.readFloat(i,d)):a===25188&&(s.bitrate=this.readUint(i,d)),i+=d}return s}readUint(e,t){if(!this.view)return 0;let r=0;for(let i=0;t>i&&this.view.byteLength>e+i;i++)r=r<<8|this.view.getUint8(e+i);return r}readFloat(e,t){return this.view?t===4?this.view.getFloat32(e,!1):t===8?this.view.getFloat64(e,!1):0:0}readInt(e,t){if(!this.view)return 0;let r=0;for(let i=0;t>i&&this.view.byteLength>e+i;i++)r=r<<8|this.view.getUint8(e+i);return t>0&&128&this.view.getUint8(e)&&(r-=1<<8*t),r}readString(e,t){if(!this.view)return"";const r=this.view.getBytes(e,t);return new TextDecoder().decode(r)}async getCodecCapabilities(){const e=await this.getDetails(),t=e.videoCodec||"";if(t==="V_VP8")return{videoCodec:"V_VP8",webCodecsCodec:"vp8",requiresKeyframeAfterConfigure:!1};if(t==="V_VP9")return{videoCodec:"V_VP9",webCodecsCodec:"vp09.00.10.08",webCodecsCodecVariants:["vp09.00.10.08","vp09.00.20.08","vp09.00.30.08","vp09.00.40.08","vp09.02.10.08","vp09.02.20.08"],requiresKeyframeAfterConfigure:!1};if(t==="V_AVC"||t==="V_MPEG4/ISO/AVC"){const r=e.videoCodecPrivate&&e.videoCodecPrivate.length>0;let i="avc1.42001e";if(r&&e.videoCodecPrivate.length>=4){const s=e.videoCodecPrivate[2],a=e.videoCodecPrivate[3];i=`avc1.${e.videoCodecPrivate[1].toString(16).padStart(2,"0")}${s.toString(16).padStart(2,"0")}${a.toString(16).padStart(2,"0")}`}return{videoCodec:t,webCodecsCodec:i,requiresKeyframeAfterConfigure:!r,supportsH264WithoutCodecPrivate:!1}}return t==="V_MPEGH/ISO/HEVC"||t==="V_MPEG-H/ISO/HEVC"?{videoCodec:t,webCodecsCodec:he(t,e.videoCodecPrivate),requiresKeyframeAfterConfigure:!1}:{videoCodec:t,webCodecsCodec:t,requiresKeyframeAfterConfigure:!1}}async getCodecFeatures(){return{supportsNativeH264Encoding:!0,supportsVP8Encoding:!0,supportsVP9Encoding:!0,supportsTranscoding:!0,outputContainers:["webm"]}}get codecType(){if(this.details){const e=this.details.videoCodec||"";if(e==="V_VP9"||e.toLowerCase().includes("vp9"))return"vp9";if(e==="V_VP8"||e.toLowerCase().includes("vp8"))return"vp8";if(e==="V_AVC"||e==="V_MPEG4/ISO/AVC"||e.toLowerCase().includes("avc"))return"h264Main";if(e==="V_MPEGH/ISO/HEVC"||e==="V_MPEG-H/ISO/HEVC")return"h265"}return"unknown"}getFile(){return this.file}},tt=class{constructor(e){y(this,"file");y(this,"view",null);y(this,"loadPromise",null);y(this,"details",null);y(this,"cachedAllVideoFrames",null);y(this,"nalLengthSize",4);y(this,"avcCInfo",null);this.file=e}async getDetails(){if(this.details)return this.details;if(await this.loadFile(),!this.view)throw Error("Failed to load file");if(8>this.view.byteLength||8>this.view.getUint32(0,!1)||!this.isString(4,"ftyp"))throw Error("File is not a valid MP4 file");const e={fileName:this.file.name,fileSize:this.file.size,duration:0,timecodeScale:1e3,tracks:[]};let t=0;const r=this.findBox(t,"moov");if(r===-1)throw Error("Could not find moov box in MP4 file");t=r+8;const i=r+this.view.getUint32(r,!1),s=this.findBox(t,"mvhd");if(s!==-1){const o=this.view.getUint8(s+8);let n,d;if(o===0)n=this.view.getUint32(s+20,!1),d=this.view.getUint32(s+24,!1);else if(o===1){n=this.view.getUint32(s+28,!1);const l=this.view.getUint32(s+32,!1);d=this.view.getUint32(s+36,!1),l>0&&p.emit("[MP4Demuxer] Warning: video duration > 2^32 units, may be truncated","warn")}else p.emit(`[MP4Demuxer] Unknown mvhd version: ${o}, assuming version 0`,"warn"),n=this.view.getUint32(s+20,!1),d=this.view.getUint32(s+24,!1);e.timecodeScale=n,e.duration=d/n*1e3}let a=t;for(;i>a;){const o=this.findBox(a,"trak",i);if(o===-1||o>=i)break;const n=this.parseTrakBox(o);n&&(e.tracks.push(n),n.type!=="video"||e.videoWidth||(e.videoWidth=n.videoWidth,e.videoHeight=n.videoHeight,e.videoRotation=n.videoRotation,e.videoCodec=n.codec,e.videoCodecPrivate=n.codecPrivate,e.videoFrameRate=n.videoFrameRate,n.timescale&&(e.timecodeScale=n.timescale)),n.type!=="audio"||e.audioCodec||(e.audioCodec=n.codec,e.audioCodecPrivate=n.codecPrivate,e.audioChannels=n.audioChannels,e.audioSampleRate=n.audioSampleRate)),a=o+this.view.getUint32(o,!1)}return this.details=e,e}async getTotalVideoFrameCount(e){var d;if(!(await this.getDetails()).tracks.find(l=>l.type==="video"))return 0;const t=this.findBox(0,"moov");if(t===-1)return 0;const r=this.findBox(t+8,"trak");if(r===-1)return 0;const i=this.findBox(r+8,"mdia");if(i===-1)return 0;const s=this.findBox(i+8,"minf");if(s===-1)return 0;const a=this.findBox(s+8,"stbl");if(a===-1)return 0;const o=this.findBox(a+8,"stsz");if(o===-1)return 0;const n=((d=this.view)==null?void 0:d.getUint32(o+16,!1))||0;return e&&e(1),n}async getVideoFrames(e){if(!(e!=null&&e.startTimestamp)&&!(e!=null&&e.maxFrames)&&this.cachedAllVideoFrames)return this.cachedAllVideoFrames;if(await this.loadFile(),!this.view)throw Error("Failed to load file");const t=await this.getDetails(),r=t.tracks.find(B=>B.type==="video");if(!r)return[];const i=[];if(this.findBox(0,"mdat")===-1)return[];const s=this.findBox(0,"moov");if(s===-1)return[];let a=this.findBox(s+8,"trak"),o=-1;for(;a!==-1;){const B=this.findBox(a+8,"mdia");if(B!==-1){const I=this.findBox(B+8,"hdlr");if(I!==-1&&this.isString(I+16,"vide")){o=a;break}}const D=this.view.getUint32(a,!1);a=this.findBox(a+D,"trak")}if(o===-1)return p.emit("[MP4Demuxer] No video track found in MP4 file","warn"),[];const n=o+8,d=this.findBox(n,"mdia");if(d===-1)return[];const l=d+8,c=this.findBox(l,"mdhd");let h=t.timecodeScale||1e3;if(c!==-1){const B=this.view.getUint8(c+8);B===0?h=this.view.getUint32(c+20,!1):B===1&&(h=this.view.getUint32(c+28,!1))}const m=this.findBox(l,"minf");if(m===-1)return[];const u=this.findBox(m+8,"stbl");if(u===-1)return[];const f=u+8,g=this.findBox(f,"stsz");let E=this.findBox(f,"stco"),T=-1,b=!1;E===-1&&(T=this.findBox(f,"co64"),T!==-1&&(E=T,b=!0));const x=this.findBox(f,"stsc"),w=this.findBox(f,"stts"),v=this.findBox(f,"stss"),C=this.findBox(f,"ctts");if(g===-1||E===-1)return[];const P=new Set;if(v!==-1){const B=this.view.getUint32(v+12,!1);let D=v+16;for(let I=0;B>I;I++){const z=this.view.getUint32(D,!1);P.add(z-1),D+=4}}else P.add(0);const A=this.view.getUint32(g+12,!1),S=this.view.getUint32(g+16,!1);p.emit(`[MP4Demuxer] getVideoFrames: sampleCount=${S} from stsz (stbl only, excludes moof fragments)`,"debug");const M=[];let $=0;if(A===0){$=g+20;for(let B=0;S>B;B++){const D=this.view.getUint32($,!1);M.push(D),$+=4}}else for(let B=0;S>B;B++)M.push(A);const F=[],k=this.view.getUint32(E+12,!1);if($=E+16,b)for(let B=0;k>B;B++){const D=this.view.getUint32($,!1),I=this.view.getUint32($+4,!1);D!==0&&p.emit(`[MP4Demuxer] co64 offset ${B} has non-zero high bits: ${D}`,"warn"),F.push(I),$+=8}else for(let B=0;k>B;B++){const D=this.view.getUint32($,!1);F.push(D),$+=4}const L=[];if(x!==-1){const B=this.view.getUint32(x+12,!1);$=x+16;for(let D=0;B>D;D++){const I=this.view.getUint32($,!1),z=this.view.getUint32($+4,!1),N=this.view.getUint32($+8,!1);L.push({firstChunk:I,samplesPerChunk:z,sampleDescriptionID:N}),$+=12}}const O=[];if(w!==-1){const B=this.view.getUint32(w+12,!1);let D=w+16;for(let I=0;B>I;I++){const z=this.view.getUint32(D,!1),N=this.view.getUint32(D+4,!1);D+=8;for(let H=0;z>H;H++)O.push(N)}}const R=[];if(C!==-1){const B=this.view.getUint8(C+8),D=this.view.getUint32(C+12,!1);let I=C+16;for(let z=0;D>z;z++){const N=this.view.getUint32(I,!1),H=this.view.getUint32(I+4,!1),_=B===1?this.view.getInt32(I+4,!1):2147483648>H?H:H-4294967296;I+=8;for(let j=0;N>j;j++)R.push(_)}}else for(let B=0;S>B;B++)R.push(0);const U=[];if(L.length>0){let B=0;for(let D=0;L.length>D;D++){const I=L[D],z=I.samplesPerChunk,N=L[D+1],H=N?N.firstChunk-2:k-1;for(let _=I.firstChunk-1;H>=_;_++){for(let j=0;z>j&&S>B;j++)U.push({chunkIndex:_,sampleIndexInChunk:j,firstSampleInChunk:B-j}),B++;if(B>=S)break}if(B>=S)break}S>U.length&&p.emit(`[MP4Demuxer] Lookup only covers ${U.length}/${S} samples`,"warn")}const W=S;let G=0;const Y=new Map;for(let B=0;W>B;B++){const D=M[B],I=O[B]||33,z=I/h*1e3;let N=-1,H=0;if(U.length>0&&U.length>B){const re=U[B];N=re.chunkIndex;for(let fe=re.firstSampleInChunk;B>fe;fe++)H+=M[fe]}else F.length>B&&(N=B,H=0);if(N===-1||N>=F.length)break;const _=F[N]+H,j=this.view.byteLength;if(0>_||0>D||_+D>j)break;const Q=new Uint8Array(0);Y.set(B,{offset:_,size:D});const ie=P.has(B),ee=R[B]||0;i.push({data:Q,timestamp:(G+ee)/h*1e3,duration:z,compositionOffset:ee/h*1e3,isKeyFrame:ie,isDisplayable:!0,trackNumber:r.number,originalFrameIndex:B}),G+=I}if(p.emit(`[MP4Demuxer] stbl frames extracted: ${i.length} of ${S} samples`,"debug"),this.detectFragmented(s)){const B=this.findBox(n,"tkhd");let D=1;if(B!==-1){const z=this.view.getUint8(B+8);D=this.view.getUint32(z===1?B+28:B+20,!1)}p.emit("[MP4Demuxer] Fragmented MP4 detected (mvex found), videoTrackId="+D,"debug");const I=await this.parseMoofFragments(D,h,i.length);p.emit(`[MP4Demuxer] moof frames: ${I.length}, total: ${i.length+I.length}`,"debug"),i.push(...I)}e!=null&&e.startTimestamp||e!=null&&e.maxFrames||(this.cachedAllVideoFrames=i);let K=i;if((e==null?void 0:e.startTimestamp)!==void 0){const B=e.startTimestamp;let D=-1;if(e!=null&&e.onlyKeyframes){for(let I=i.length-1;I>=0;I--){const z=i[I];if(z.timestamp>=0&&z.isKeyFrame&&B>=z.timestamp){D=I;break}}if(D===-1)for(let I=0;i.length>I;I++){const z=i[I];if(z.timestamp>=0&&z.isKeyFrame){D=I;break}}}else for(let I=0;i.length>I;I++){const z=i[I];if(z.timestamp>=0&&z.timestamp>=B){D=I;break}}if(0>D){let I=0;for(let z=0;i.length>z;z++)if(i[z].timestamp>=0){I=z;break}K=i.slice(I)}else K=i.slice(D)}if(e!=null&&e.onlyKeyframes&&(K=K.filter(B=>B.isKeyFrame)),K=K.filter(B=>B.timestamp>=0),(e==null?void 0:e.endTimestamp)!==void 0&&(e==null?void 0:e.onlyKeyframes)){const B=e.endTimestamp;K=K.filter(D=>B>D.timestamp)}(e==null?void 0:e.maxFrames)!==void 0&&(K=K.slice(0,e.maxFrames));for(const B of K){if(B.data.length>0||B.originalFrameIndex===void 0)continue;const D=Y.get(B.originalFrameIndex);if(!D)continue;const I=await this.view.readBytes(D.offset,D.size);if(B.data=I,t.videoCodec==="V_MPEG4/ISO/AVC"&&this.nalLengthSize>0&&I.length>this.nalLengthSize&&!B.isKeyFrame){let z=!1,N=0;for(;I.length>N+this.nalLengthSize;){const H=new DataView(I.buffer,I.byteOffset+N,this.nalLengthSize);let _=0;if(_=this.nalLengthSize===4?H.getUint32(0,!1):this.nalLengthSize===2?H.getUint16(0,!1):H.getUint8(0),N+this.nalLengthSize+_>I.length)break;const j=I.slice(N+this.nalLengthSize,N+this.nalLengthSize+_);if(this.getNALUnitType(j)===5){z=!0;break}N+=this.nalLengthSize+_}z&&(p.emit(`[MP4Demuxer] Frame ${B.originalFrameIndex} contains IDR but not in stss table, marking as keyframe`,"warn"),B.isKeyFrame=!0)}}return K}async getAudioFrames(e={}){if(await this.loadFile(),!this.view)throw Error("Failed to load file");const{startTimestamp:t,endTimestamp:r,maxFrames:i}=e,s=t??-1/0,a=r??1/0;if(!(await this.getDetails()).tracks.find(D=>D.type==="audio"))return[];const o=[],n=this.findBox(0,"moov");if(n===-1)return[];const d=n+this.view.getUint32(n,!1);let l=this.findBox(n+8,"trak",d),c=-1,h=0;for(;l!==-1;){const D=this.view.getUint32(l,!1),I=this.findBox(l+8,"mdia",l+D);if(I!==-1){const z=this.view.getUint32(I,!1),N=this.findBox(I+8,"hdlr",I+z);if(N!==-1&&this.isString(N+16,"soun")){c=l,h=D;break}}l=this.findBox(l+D,"trak",d)}if(c===-1)return[];const m=this.findBox(c+8,"mdia",c+h);if(m===-1)return[];const u=m+this.view.getUint32(m,!1),f=m+8,g=this.findBox(f,"minf",u);if(g===-1)return[];const E=this.view.getUint32(g,!1),T=this.findBox(g+8,"stbl",g+E);if(T===-1)return[];const b=T+this.view.getUint32(T,!1),x=T+8,w=this.findBox(f,"mdhd",u);let v=1e3;if(w!==-1){const D=this.view.getUint8(w+8);v=this.view.getUint32(D===0?w+20:w+28,!1)}const C=this.findBox(x,"stsz",b),P=this.findBox(x,"stts",b),A=this.findBox(x,"stsc",b);if(C===-1||P===-1)return[];const S=this.view.getUint32(C+12,!1),M=this.view.getUint32(C+16,!1),$=[];let F=0;if(S===0){F=C+20;for(let D=0;M>D;D++){const I=this.view.getUint32(F,!1);$.push(I),F+=4}}else for(let D=0;M>D;D++)$.push(S);let k=this.findBox(x,"stco",b),L=-1,O=!1;if(k===-1&&(L=this.findBox(x,"co64",b),L!==-1&&(k=L,O=!0)),k===-1)return[];const R=this.view.getUint32(k+12,!1),U=[];if(F=k+16,O)for(let D=0;R>D;D++){const I=this.view.getUint32(F,!1),z=this.view.getUint32(F+4,!1);I!==0&&p.emit(`[MP4Demuxer] Audio co64 offset ${D} has non-zero high bits: ${I}`,"warn"),U.push(z),F+=8}else for(let D=0;R>D;D++){const I=this.view.getUint32(F,!1);U.push(I),F+=4}const W=[];if(A!==-1){const D=this.view.getUint32(A+12,!1);F=A+16;for(let I=0;D>I;I++){const z=this.view.getUint32(F,!1),N=this.view.getUint32(F+4,!1),H=this.view.getUint32(F+8,!1);W.push({firstChunk:z,samplesPerChunk:N,sampleDescriptionID:H}),F+=12}}const G=[];if(W.length>0){let D=0;for(let I=0;W.length>I;I++){const z=W[I],N=z.samplesPerChunk,H=W[I+1],_=H?H.firstChunk-2:R-1;for(let j=z.firstChunk-1;_>=j;j++){for(let Q=0;N>Q&&M>D;Q++)G.push({chunkIndex:j,sampleIndexInChunk:Q,firstSampleInChunk:D-Q}),D++;if(D>=M)break}if(D>=M)break}}const Y=[];if(P!==-1){const D=this.view.getUint32(P+12,!1);let I=P+16;for(let z=0;D>z;z++){const N=this.view.getUint32(I,!1),H=this.view.getUint32(I+4,!1);I+=8;for(let _=0;N>_;_++)Y.push(H)}}let K=0;const B=this.view.byteLength;for(let D=0;M>D;D++){const I=$[D],z=Y[D]||1024,N=z/v*1e3,H=K/v*1e3;if(K+=z,s>=H+N)continue;if(H>=a)break;let _=-1,j=0;if(G.length>0&&G.length>D){const ee=G[D];_=ee.chunkIndex;for(let re=ee.firstSampleInChunk;D>re;re++)j+=$[re]}else U.length>D&&(_=D,j=0);if(_===-1||_>=U.length)break;const Q=U[_]+j;if(0>Q||0>I||Q+I>B)break;const ie=await this.view.readBytes(Q,I);if(o.push({data:ie,timestamp:H,duration:N,isKeyFrame:!0,trackNumber:2}),i!==void 0&&o.length>=i)break}return o}async loadFile(){return this.loadPromise||(this.loadPromise=(async()=>{this.view=new Dt(this.file),await this.loadMetadataRegions()})()),this.loadPromise}async loadMetadataRegions(){if(!this.view)return;const e=this.file.size;let t=0;for(;e>=t+8;){const r=Math.min(16,e-t),i=await this.view.readBytes(t,r),s=new DataView(i.buffer,i.byteOffset,i.byteLength);let a=s.getUint32(0,!1),o=8;if(a===1){if(16>i.byteLength)break;a=4294967296*s.getUint32(8,!1)+s.getUint32(12,!1),o=16}else a===0&&(a=e-t);if(o>a||t+a>e)break;String.fromCharCode(i[4],i[5],i[6],i[7])==="mdat"?await this.view.loadRange(t,o):await this.view.loadRange(t,a),t+=a}}findBox(e,t,r){if(!this.view)return-1;const i=r??this.view.byteLength;let s=e,a=0;for(;i>=s+8&&1e5>a;){a++;const o=this.view.getUint32(s,!1);let n=o;if(o===1){if(s+16>i){s+=1;continue}n=4294967296*this.view.getUint32(s+8,!1)+this.view.getUint32(s+12,!1)}else o===0&&(n=i-s);if(8>n||s+n>i)s+=1;else{if(this.isString(s+4,t))return s;s+=n}}return-1}isString(e,t){if(!this.view)return!1;for(let r=0;t.length>r;r++)if(this.view.getUint8(e+r)!==t.charCodeAt(r))return!1;return!0}parseTrakBox(e){if(!this.view)return null;const t=e+8,r=this.findBox(t,"tkhd");let i=1,s=0;if(r!==-1){const P=this.view.getUint8(r+8);i=this.view.getUint32(P===1?r+28:r+20,!1);const A=P===1?r+60:r+48;if(this.view.byteLength>=A+8){const M=this.view.getInt32(A,!1),$=this.view.getInt32(A+4,!1);M===0&&$===65536?s=90:M===-65536?s=180:M===0&&$===-65536&&(s=270)}}const a=this.findBox(t,"mdia");if(a===-1)return null;const o=a+8;let n;const d=this.findBox(o,"mdhd");if(d!==-1){const P=this.view.getUint8(d+8);P===0?n=this.view.getUint32(d+20,!1):P===1&&(n=this.view.getUint32(d+28,!1))}const l=this.findBox(o,"hdlr");let c="video";if(l!==-1){const P=String.fromCharCode(this.view.getUint8(l+16),this.view.getUint8(l+17),this.view.getUint8(l+18),this.view.getUint8(l+19));if(P==="soun")c="audio";else{if(P!=="vide")return null;c="video"}}const h=this.findBox(o,"minf");if(h===-1)return null;const m=this.findBox(h+8,"stbl");if(m===-1)return null;const u=m+8,f=this.findBox(u,"stsd");if(f===-1)return null;let g,E="",T=0,b=0,x=2,w=48e3,v=30;if(c==="video"){const P=this.findBox(u,"stts");if(P!==-1&&n!==void 0&&n>0&&this.view.getUint32(P+12,!1)>0){const A=this.view.getUint32(P+20,!1);if(A>0){const S=n/A;1>S||S>240||(v=Math.round(100*S)/100)}}}const C=f+16;if(this.isString(C+4,"avc1")){E="V_MPEG4/ISO/AVC",T=this.view.getUint16(C+32,!1),b=this.view.getUint16(C+34,!1);const P=C+this.view.getUint32(C,!1);for(let A=C+78;P>=A+8;A++)if(this.isString(A+4,"avcC")){const S=this.view.getUint32(A,!1);if(S>=8&&P>=S+A){const M=S-8;if(M>0&&1e3>M){g=new Uint8Array(this.view.getBytes(A+8,M));const $=this.parseAvcCBox(g);$?(this.avcCInfo=$,this.nalLengthSize=$.nalLengthSize,$.valid||p.emit("[MP4Demuxer] avcC box missing SPS or PPS data","warn")):p.emit("[MP4Demuxer] Failed to parse avcC box","warn")}break}}}else if(this.isString(C+4,"hvc1")||this.isString(C+4,"hev1")){E="V_MPEGH/ISO/HEVC",T=this.view.getUint16(C+32,!1),b=this.view.getUint16(C+34,!1);const P=C+this.view.getUint32(C,!1);for(let A=C+78;P>=A+8;A++)if(this.isString(A+4,"hvcC")){const S=this.view.getUint32(A,!1);if(S>=8&&P>=S+A){const M=S-8;M>0&&1e4>M&&(g=new Uint8Array(this.view.getBytes(A+8,M)),p.emit("[MP4Demuxer] Found H.265/HEVC codec with hvcC box","debug"));break}}}else if(this.isString(C+4,"mp4a")){E="mp4a",x=this.view.getUint16(C+24,!1),w=this.view.getUint32(C+32,!1)>>>16;const P=C+this.view.getUint32(C,!1),A=this.findBox(C+36,"esds");if(A!==-1&&P>A&&A>=C){const S=this.view.getUint32(A,!1),M=S-8;if(M>0&&1e3>M&&(g=new Uint8Array(this.view.getBytes(A+8,M))),w===0||w>96e3){const $=A+12,F=Math.min(A+S,P);for(let k=$;F-5>k;k++)if(this.view.getUint8(k)===5){const L=this.view.getUint8(k+1);if(L>0&&F>=k+2+L){const O=(7&this.view.getUint8(k+2))<<1|(128&this.view.getUint8(k+3))>>7,R=[96e3,88200,64e3,48e3,44100,32e3,24e3,22050,16e3,12e3,11025,8e3,7350];R.length>O&&(w=R[O]);break}}}}else{const S=this.buildAacAudioSpecificConfig(w,x);S?(p.emit(`[MP4Demuxer] No esds box found - synthesizing AAC-LC AudioSpecificConfig (${w}Hz, ${x}ch)`,"debug"),g=S):p.emit("[MP4Demuxer] No esds box found for AAC audio - decoder may fail","warn")}}else if(c==="video"){const P=String.fromCharCode(this.view.getUint8(C+4),this.view.getUint8(C+5),this.view.getUint8(C+6),this.view.getUint8(C+7));p.emit(`[MP4Demuxer] Unrecognized video sample entry fourcc: '${P}'`,"warn"),E=P}return{number:i,type:c,codec:E,codecPrivate:g,timescale:n,videoWidth:c==="video"?T:void 0,videoHeight:c==="video"?b:void 0,videoRotation:c==="video"?s:void 0,videoFrameRate:c==="video"?v:void 0,audioChannels:c==="audio"?x:void 0,audioSampleRate:c==="audio"?w:void 0}}async getCodecCapabilities(){const e=await this.getDetails(),t=e.videoCodec||"";if(t==="V_VP8")return{videoCodec:"V_VP8",webCodecsCodec:"vp8",requiresKeyframeAfterConfigure:!1};if(t==="V_VP9")return{videoCodec:"V_VP9",webCodecsCodec:"vp09.00.10.08",webCodecsCodecVariants:["vp09.00.10.08","vp09.00.20.08","vp09.00.30.08","vp09.00.40.08","vp09.02.10.08","vp09.02.20.08"],requiresKeyframeAfterConfigure:!1};if(t==="V_AVC"||t==="V_MPEG4/ISO/AVC"){const r=e.videoCodecPrivate&&e.videoCodecPrivate.length>0;let i="avc1.42001e";if(r&&e.videoCodecPrivate.length>=4){const s=e.videoCodecPrivate[2],a=e.videoCodecPrivate[3];i=`avc1.${e.videoCodecPrivate[1].toString(16).padStart(2,"0")}${s.toString(16).padStart(2,"0")}${a.toString(16).padStart(2,"0")}`}return{videoCodec:t,webCodecsCodec:i,requiresKeyframeAfterConfigure:!r,supportsH264WithoutCodecPrivate:!1}}return t==="V_MPEGH/ISO/HEVC"||t==="V_MPEG-H/ISO/HEVC"?{videoCodec:t,webCodecsCodec:he(t,e.videoCodecPrivate),requiresKeyframeAfterConfigure:!1}:{videoCodec:t,webCodecsCodec:t,requiresKeyframeAfterConfigure:!1}}async getCodecFeatures(){return{supportsNativeH264Encoding:!0,supportsVP8Encoding:!1,supportsVP9Encoding:!0,supportsTranscoding:!0,outputContainers:["mp4"]}}parseAvcCBox(e){if(7>e.length)return p.emit("[MP4Demuxer] avcC data too short: "+e.length,"warn"),null;const t=e[0];t!==1&&p.emit("[MP4Demuxer] Unexpected avcC version: "+t,"warn");const r=e[1],i=e[2],s=e[3],a=1+(3&e[4]),o=31&e[5];let n=6,d=0;for(let l=0;o>l;l++){if(n+2>e.length)return p.emit("[MP4Demuxer] avcC SPS data incomplete","warn"),null;if(n+=2+(e[n]<<8|e[n+1]),n>e.length)return p.emit(`[MP4Demuxer] SPS ${l} extends beyond avcC data`,"warn"),null}return e.length>n&&(d=e[n]),{configurationVersion:t,profile:r,profileCompatibility:i,level:s,nalLengthSize:a,spsCount:o,ppsCount:d,valid:o>0&&d>0}}getNALUnitType(e){return e.length===0?0:31&e[0]}getAvcCInfo(){return this.avcCInfo}get codecType(){if(this.details){const e=this.details.videoCodec||"";if(e==="V_AVC"||e==="V_MPEG4/ISO/AVC"||e.toLowerCase().includes("avc")||e.toLowerCase().includes("h264")){const t=this.details.videoCodecPrivate;return t&&t.length>=2&&t[1]===100?"h264High":"h264Main"}if(e==="V_MPEGH/ISO/HEVC"||e==="V_MPEG-H/ISO/HEVC")return"h265"}return"unknown"}getFile(){return this.file}detectFragmented(e){return!!this.view&&this.findBox(e+8,"mvex")!==-1}async parseMoofFragments(e,t,r){if(!this.view)return[];const i=[],s=this.view.byteLength;let a=this.findBox(0,"moof");for(;a!==-1;){const o=this.view.getUint32(a,!1);if(8>o||a+o>s)break;const n=a+o;let d=this.findBox(a+8,"traf");for(;d!==-1&&n>d;){const l=this.view.getUint32(d,!1),c=d+8,h=d+l,m=this.findBox(c,"tfhd");if(m===-1||m>=h){d=this.findBox(d+l,"traf");continue}const u=16777215&this.view.getUint32(m+8,!1);if(this.view.getUint32(m+12,!1)!==e){d=this.findBox(d+l,"traf");continue}let f=m+16,g=0,E=0,T=0;1&u&&(f+=8),2&u&&(f+=4),8&u&&(g=this.view.getUint32(f,!1),f+=4),16&u&&(E=this.view.getUint32(f,!1),f+=4),32&u&&(T=this.view.getUint32(f,!1),f+=4);const b=this.findBox(c,"tfdt");let x=0;b!==-1&&h>b&&(x=this.view.getUint8(b+8)===1?4294967296*this.view.getUint32(b+12,!1)+this.view.getUint32(b+16,!1):this.view.getUint32(b+12,!1));const w=this.findBox(c,"trun");if(w===-1||w>=h){d=this.findBox(d+l,"traf");continue}const v=this.view.getUint8(w+8),C=16777215&this.view.getUint32(w+8,!1),P=this.view.getUint32(w+12,!1);let A=w+16,S=0;1&C&&(S=this.view.getInt32(A,!1),A+=4),4&C&&(A+=4);let M=a+S,$=x;for(let F=0;P>F;F++){let k=g,L=E,O=T,R=0;if(256&C&&(k=this.view.getUint32(A,!1),A+=4),512&C&&(L=this.view.getUint32(A,!1),A+=4),1024&C&&(O=this.view.getUint32(A,!1),A+=4),2048&C&&(R=v===1?this.view.getInt32(A,!1):this.view.getUint32(A,!1),A+=4),0>=L||0>M||M+L>s)break;const U=await this.view.readBytes(M,L);i.push({data:U,timestamp:($+R)/t*1e3,duration:k/t*1e3,compositionOffset:R/t*1e3,isKeyFrame:!(65536&O),isDisplayable:!0,trackNumber:e,originalFrameIndex:r+i.length}),M+=L,$+=k}d=this.findBox(d+l,"traf")}a=this.findBox(a+o,"moof")}return i}buildAacAudioSpecificConfig(e,t){const r=[96e3,88200,64e3,48e3,44100,32e3,24e3,22050,16e3,12e3,11025,8e3,7350].indexOf(e);if(r!==-1&&t>=1&&7>=t)return new Uint8Array([16|r>>1,(1&r)<<7|t<<3])}},It=class extends Te{},Bt=class extends tt{},ui=class{constructor(e){y(this,"width");y(this,"height");y(this,"duration");y(this,"timecodeScale");y(this,"videoCodec");y(this,"videoCodecPrivate");y(this,"audioCodec");y(this,"audioCodecPrivate");y(this,"audioCodecState");y(this,"audioChannels");y(this,"audioSampleRate");y(this,"videoTrackName");y(this,"frames",[]);y(this,"tiledImages",[]);this.width=e.width,this.height=e.height,this.duration=e.duration,this.timecodeScale=e.timecodeScale||1e6,this.videoCodec=e.videoCodec||"V_VP8",this.videoCodecPrivate=e.videoCodecPrivate,this.audioCodec=e.audioCodec,this.audioCodecPrivate=e.audioCodecPrivate,this.audioCodecState=e.audioCodecState,this.audioChannels=e.audioChannels||2,this.audioSampleRate=e.audioSampleRate||44100,this.videoTrackName=e.videoTrackName||"Video",this.tiledImages=e.tiledImages||[]}setVideoCodec(e,t){this.videoCodec=e,t!==void 0&&(this.videoCodecPrivate=t)}setAudioCodec(e,t,r,i){this.audioCodec=e,t!==void 0&&(this.audioCodecPrivate=t),r!==void 0&&(this.audioSampleRate=r),i!==void 0&&(this.audioChannels=i)}addFrame(e){if((e.trackNumber||1)===1&&this.tiledImages.length>0){const t=this.getCompositeImagesForFrame(e.timestamp);t.length>0&&(e.tiledImages=t)}this.frames.push(e)}addFrames(e){this.frames.push(...e)}getCompositeImagesForFrame(e){return this.tiledImages.filter(t=>e>=t.startTimeMs&&t.startTimeMs+t.durationMs>e).sort((t,r)=>(t.zIndex||0)-(r.zIndex||0))}generateVideo(){let e=this.duration;if(this.frames.length>0){const t=this.frames.map(a=>a.timestamp),r=Math.min(...t),i=Math.max(...t),s=t.filter(a=>a>=0);e=i-(s.length>0?Math.min(...s):r),this.duration=e}try{const t=[];t.push(this.writeEBMLHeader()),t.push(this.writeSegment());const r=new Uint8Array(this.getTotalSize(t));let i=0;for(const s of t)r.set(s,i),i+=s.byteLength;return new Blob([r],{type:"video/webm"})}finally{}}writeEBMLHeader(){const e=[];e.push(this.writeElement(17030,this.writeUint(1))),e.push(this.writeElement(17143,this.writeUint(1))),e.push(this.writeElement(17138,this.writeUint(4))),e.push(this.writeElement(17139,this.writeUint(8))),e.push(this.writeElement(17026,this.writeString("webm"))),e.push(this.writeElement(236,new Uint8Array([0,0]))),e.push(this.writeElement(17031,this.writeUint(1))),e.push(this.writeElement(17029,this.writeUint(1)));const t=this.concatenate(e);return this.writeElement(440786851,t)}writeSegment(){const e=this.writeInfo(),t=this.writeTracks(),r=this.writeClusters(),i=this.writeDurationCues(),s=this.writeSeekHead(0,0,0);let a=s.length,o=a;a+=e.length;let n=a;a+=t.length;let d=a+r.length,l=this.writeSeekHead(o,n,d);Math.abs(l.length-s.length)>0&&(a=0,a+=l.length,o=a,a+=e.length,n=a,a+=t.length,d=a+r.length,l=this.writeSeekHead(o,n,d));const c=this.concatenate([l,e,t,r,i]),h=this.encodeElementId(408125543),m=new Uint8Array([1,255,255,255,255,255,255,255]),u=new Uint8Array(h.byteLength+m.byteLength+c.byteLength);let f=0;return u.set(h,f),f+=h.byteLength,u.set(m,f),f+=m.byteLength,u.set(c,f),u}writeSeekHead(e,t,r){const i=[],s=this.writeSeekEntry(357149030,e);i.push(s);const a=this.writeSeekEntry(374648427,t);i.push(a);const o=this.writeSeekEntry(475249519,r);i.push(o);const n=this.concatenate(i);return this.writeElement(290298740,n)}writeSeekEntry(e,t){const r=[],i=this.encodeElementId(e);return r.push(this.writeElement(21419,i)),r.push(this.writeElement(21420,this.writeUint(t))),this.writeElement(19899,this.concatenate(r))}writeDurationCues(){const e=[],t=[];for(let i=0;this.duration>=i;i+=1e4)t.push(i);t[t.length-1]!==this.duration&&t.push(this.duration);for(const i of t){if(i>this.duration)continue;const s=[];s.push(this.writeElement(179,this.writeUint(Math.floor(i))));const a=[];a.push(this.writeElement(247,this.writeUint(1))),a.push(this.writeElement(241,this.writeUint(0))),s.push(this.writeElement(183,this.concatenate(a))),e.push(this.writeElement(187,this.concatenate(s)))}const r=this.concatenate(e);return this.writeElement(475249519,r)}writeInfo(){const e=[];e.push(this.writeElement(2807729,this.writeUint(this.timecodeScale)));const t=this.writeFloat(this.duration);e.push(this.writeElement(17545,t)),e.push(this.writeElement(19840,this.writeString("Videolab"))),e.push(this.writeElement(22337,this.writeString("Created with Videolab")));const r=this.concatenate(e);return this.writeElement(357149030,r)}writeTracks(){const e=[],t=new Set;for(const i of this.frames)t.add(i.trackNumber||1);for(const i of Array.from(t).sort())i===1?e.push(this.writeVideoTrackEntry()):i===2&&e.push(this.writeAudioTrackEntry());const r=this.concatenate(e);return this.writeElement(374648427,r)}writeVideoTrackEntry(){const e=[];e.push(this.writeElement(215,this.writeUint(1))),e.push(this.writeElement(29637,this.writeUint(1))),e.push(this.writeElement(131,this.writeUint(1))),e.push(this.writeElement(134,this.writeString(this.videoCodec))),this.videoCodecPrivate&&e.push(this.writeElement(2459272,this.videoCodecPrivate)),e.push(this.writeElement(21358,this.writeString(this.videoTrackName)));const t=this.writeVideoSettings();e.push(this.writeElement(224,t));const r=this.concatenate(e);return this.writeElement(174,r)}writeAudioTrackEntry(){const e=[];e.push(this.writeElement(215,this.writeUint(2))),e.push(this.writeElement(29637,this.writeUint(2))),e.push(this.writeElement(131,this.writeUint(2))),e.push(this.writeElement(134,this.writeString(this.audioCodec||"A_UNCOMPRESSED"))),this.audioCodecState&&this.audioCodecState.byteLength>0?e.push(this.writeElement(25506,this.audioCodecState)):this.audioCodecPrivate&&this.audioCodecPrivate.byteLength>0&&e.push(this.writeElement(this.audioCodec==="A_VORBIS"?25506:2459272,this.audioCodecPrivate)),e.push(this.writeElement(21358,this.writeString("Audio")));const t=this.writeAudioSettings();e.push(this.writeElement(225,t));const r=this.concatenate(e);return this.writeElement(174,r)}writeAudioSettings(){const e=[];return e.push(this.writeElement(181,this.writeFloat(this.audioSampleRate))),e.push(this.writeElement(159,this.writeUint(this.audioChannels))),this.concatenate(e)}writeVideoSettings(){const e=[];return e.push(this.writeElement(176,this.writeUint(this.width))),e.push(this.writeElement(186,this.writeUint(this.height))),this.concatenate(e)}writeClusters(){var m;if(this.frames.length===0)return new Uint8Array(0);const e=[...this.frames].sort((u,f)=>u.timestamp-f.timestamp),t=e.filter(u=>(u.trackNumber||1)===1),r=e.filter(u=>u.trackNumber===2),i=t.length>0?Math.min(...t.map(u=>u.timestamp)):1/0,s=r.length>0?Math.min(...r.map(u=>u.timestamp)):1/0,a=e.map(u=>u.timestamp);let o=Math.min(...a);if(i-s>5e3)o=Math.min(s,i);else{const u=a.filter(f=>f>=0);u.length>0&&(o=Math.min(...u))}const n=e.map(u=>({...u,timestamp:u.timestamp-o})),d=[];let l=[],c=((m=n[0])==null?void 0:m.timestamp)??0;for(const u of n)u.timestamp-c>2e3&&l.length>0?(d.push(l),l=[u],c=u.timestamp):l.push(u);l.length>0&&d.push(l);const h=[];for(let u=0;d.length>u;u++){const f=d[u],g=Math.min(...f.map(b=>b.timestamp)),E=f.map(b=>({...b,timestamp:b.timestamp-g})),T=this.writeCluster(g,E);h.push(T)}return this.concatenate(h)}writeCluster(e,t){const r=[];r.push(this.writeElement(231,this.writeInt(Math.round(e*this.timecodeScale/1e6))));for(const s of t){const a=this.writeSimpleBlock(s,0);r.push(a)}const i=this.concatenate(r);return this.writeElement(524531317,i)}writeSimpleBlock(e,t){const r=e.trackNumber||1;let i=[];i=128>r?[128|r]:16384>r?[64|r>>8&63,255&r]:[32|r>>16&31,r>>8&255,255&r];const s=new Uint8Array(i.length+2+1+e.data.byteLength);let a=0;for(const n of i)s[a++]=n;const o=Math.round(e.timestamp-t);return s[a++]=o>>8&255,s[a++]=255&o,s[a++]=e.isKeyFrame?128:0,s.set(e.data,a),this.writeElement(163,s)}writeElement(e,t){const r=this.encodeElementId(e),i=this.encodeVarInt(t.byteLength),s=new Uint8Array(r.byteLength+i.byteLength+t.byteLength);let a=0;return s.set(r,a),a+=r.byteLength,s.set(i,a),a+=i.byteLength,s.set(t,a),s}encodeElementId(e){return 256>e?new Uint8Array([e]):65536>e?new Uint8Array([e>>8&255,255&e]):16777216>e?new Uint8Array([e>>16&255,e>>8&255,255&e]):new Uint8Array([e>>24&255,e>>16&255,e>>8&255,255&e])}encodeVarInt(e){return 128>e?new Uint8Array([128|e]):16384>e?new Uint8Array([64|e>>8&63,255&e]):2097152>e?new Uint8Array([32|e>>16&31,e>>8&255,255&e]):new Uint8Array([16|e>>24&15,e>>16&255,e>>8&255,255&e])}writeUint(e){return e===0?new Uint8Array([0]):256>e?new Uint8Array([e]):65536>e?new Uint8Array([e>>8,255&e]):16777216>e?new Uint8Array([e>>16,e>>8&255,255&e]):new Uint8Array([e>>24,e>>16&255,e>>8&255,255&e])}writeInt(e){return e>=-128&&128>e?new Uint8Array([255&e]):e>=-32768&&32768>e?new Uint8Array([e>>8&255,255&e]):new Uint8Array([e>>24&255,e>>16&255,e>>8&255,255&e])}writeFloat(e){const t=new ArrayBuffer(8);return new DataView(t).setFloat64(0,e,!1),new Uint8Array(t)}writeString(e){return new TextEncoder().encode(e)}concatenate(e){const t=e.reduce((s,a)=>s+a.byteLength,0),r=new Uint8Array(t);let i=0;for(const s of e)r.set(s,i),i+=s.byteLength;return r}getTotalSize(e){return e.reduce((t,r)=>t+r.byteLength,0)}},fi=class{constructor(e){y(this,"width");y(this,"height");y(this,"duration");y(this,"timecodeScale");y(this,"audioChannels");y(this,"audioSampleRate");y(this,"videoCodec");y(this,"audioCodec","mp4a");y(this,"videoCodecPrivate");y(this,"audioCodecPrivate");y(this,"frames",[]);y(this,"nalLengthSize",4);if(this.width=e.width,this.height=e.height,this.duration=e.duration,this.timecodeScale=e.timecodeScale||1e3,this.audioChannels=e.audioChannels||2,this.audioSampleRate=e.audioSampleRate||48e3,this.videoCodecPrivate=e.videoCodecPrivate,this.audioCodecPrivate=e.audioCodecPrivate,this.videoCodec=e.videoCodec||(()=>{throw Error("videoCodec must be specified in MP4EncodingOptions")})(),this.videoCodecPrivate&&this.getMP4CodecString(this.videoCodec)==="avc1"){const t=this.parseAvcCBox(this.videoCodecPrivate);t&&(this.nalLengthSize=t.nalLengthSize,t.valid||p.emit("[MP4Muxer] avcC box missing SPS or PPS data","debug"))}}addFrame(e){this.frames.push(e)}addFrames(e){this.frames.push(...e)}setVideoCodec(e,t){this.videoCodec=e,t&&(this.videoCodecPrivate=t,this.getMP4CodecString(e)!=="avc1"||5>t.length||(this.nalLengthSize=1+(3&t[4])))}setAudioCodec(e,t,r,i){this.audioCodec=e==="A_OPUS"||e.toLowerCase().includes("opus")?"Opus":e==="A_AAC"||e.toLowerCase().includes("aac")||e.toLowerCase().includes("mp4a")?"mp4a":e,t&&(this.audioCodecPrivate=t),r!==void 0&&(this.audioSampleRate=r),i!==void 0&&(this.audioChannels=i)}generateVideo(){const e=this.frames.filter(c=>(c.trackNumber||1)===1),t=this.frames.filter(c=>c.trackNumber===2);let r=0,i=0;if(e.length>0)for(const c of e){const h=c.timestamp+(c.duration||0);h>r&&(r=h)}t.length>0&&(i=1024*t.length/this.audioSampleRate*1e3);const s=Math.max(r,i);if(s>0&&(this.duration=s),p.emit(`[MP4Muxer] generateVideo: ${e.length} video frames, ${t.length} audio frames, videoDurationMs=${r.toFixed(1)}ms, audioDurationMs=${i.toFixed(1)}ms, actualDurationMs=${s.toFixed(1)}ms, this.duration=${this.duration.toFixed(1)}ms`,"debug"),e.length>0){const c=e[e.length-1];p.emit(`[MP4Muxer] lastVideoFrame: timestamp=${c.timestamp.toFixed(2)}ms, duration=${(c.duration||0).toFixed(2)}ms`,"debug")}const a=this.writeFtyp(),o=this.writeMovieBox(e,t,0),n=[a,this.writeMovieBox(e,t,a.byteLength+o.byteLength+8),this.writeMediaDataBox(e,t)],d=new Uint8Array(this.getTotalSize(n));let l=0;for(const c of n)d.set(c,l),l+=c.byteLength;return new Blob([d],{type:"video/mp4"})}writeFtyp(){const e=["isom","iso2","avc1"],t=new Uint8Array(28),r=new DataView(t.buffer,t.byteOffset,t.byteLength);let i=0;r.setUint32(i,28,!1),i+=4,this.writeString(t,i,"ftyp"),i+=4,this.writeString(t,i,"isom"),i+=4,r.setUint32(i,512,!1),i+=4;for(const s of e)this.writeString(t,i,s),i+=4;return t}writeMovieBox(e,t,r){const i=[];i.push(this.writeMvhd());let s=0;for(const n of e)s+=n.data.byteLength;e.length>0&&i.push(this.writeTrak(1,e,!0,r)),t.length>0&&i.push(this.writeTrak(2,t,!1,r+s)),i.push(this.writeMvex()),i.push(this.writeUdta());const a=new Uint8Array(this.getTotalSize(i)+8);let o=8;for(const n of i)a.set(n,o),o+=n.byteLength;return new DataView(a.buffer,a.byteOffset,8).setUint32(0,a.byteLength,!1),this.writeString(a,4,"moov"),a}writeMvhd(){const e=Math.floor(this.duration/1e3*this.timecodeScale),t=this.timecodeScale,r=new Uint8Array(108),i=new DataView(r.buffer,r.byteOffset,r.byteLength);let s=0;i.setUint32(s,108,!1),s+=4,this.writeString(r,s,"mvhd"),s+=4,i.setUint32(s,0,!1),s+=4,i.setUint32(s,Math.floor(Date.now()/1e3+2082844800),!1),s+=4,i.setUint32(s,Math.floor(Date.now()/1e3+2082844800),!1),s+=4,i.setUint32(s,t,!1),s+=4,i.setUint32(s,e,!1),s+=4,i.setUint32(s,65536,!1),s+=4,i.setUint16(s,256,!1),s+=2,s+=10;for(let a=0;9>a;a++)i.setUint32(s,a===0||a===4||a===8?65536:0,!1),s+=4;for(let a=0;6>a;a++)i.setUint32(s,0,!1),s+=4;return i.setUint32(s,3,!1),s+=4,r}writeTrak(e,t,r,i){const s=[];s.push(this.writeTkhd(e,r));const a=r?this.computeCttsShiftUnits(t):0;if(r){const d=this.writeEdtsForVideo(t,a);d&&s.push(d)}s.push(this.writeMdia(t,r,i,a));const o=new Uint8Array(this.getTotalSize(s)+8);let n=8;for(const d of s)o.set(d,n),n+=d.byteLength;return new DataView(o.buffer,o.byteOffset,8).setUint32(0,o.byteLength,!1),this.writeString(o,4,"trak"),o}computeCttsShiftUnits(e){let t=0,r=0;for(const i of e){const s=Math.round(i.timestamp/1e3*this.timecodeScale)-r;t>s&&(t=s),r+=Math.floor((i.duration||0)/1e3*this.timecodeScale)}return Math.max(0,-t)}writeEdtsForVideo(e,t){if(e.length===0||t===0)return null;let r=0;for(const d of e){const l=d.timestamp+(d.duration||0);l>r&&(r=l)}const i=Math.floor(r/1e3*this.timecodeScale),s=new Uint8Array(28),a=new DataView(s.buffer);let o=0;a.setUint32(o,28,!1),o+=4,this.writeString(s,o,"elst"),o+=4,a.setUint32(o,0,!1),o+=4,a.setUint32(o,1,!1),o+=4,a.setUint32(o,i,!1),o+=4,a.setUint32(o,t,!1),o+=4,a.setUint32(o,65536,!1);const n=new Uint8Array(36);return new DataView(n.buffer).setUint32(0,36,!1),this.writeString(n,4,"edts"),n.set(s,8),n}writeTkhd(e,t){const r=Math.floor(this.duration/1e3*this.timecodeScale),i=new Uint8Array(92),s=new DataView(i.buffer,i.byteOffset,i.byteLength);let a=0;s.setUint32(a,92,!1),a+=4,this.writeString(i,a,"tkhd"),a+=4,s.setUint32(a,15,!1),a+=4,s.setUint32(a,Math.floor(Date.now()/1e3+2082844800),!1),a+=4,s.setUint32(a,Math.floor(Date.now()/1e3+2082844800),!1),a+=4,s.setUint32(a,e,!1),a+=4,s.setUint32(a,0,!1),a+=4,s.setUint32(a,r,!1),a+=4,a+=8,s.setUint16(a,0,!1),a+=2,s.setUint16(a,0,!1),a+=2,s.setUint16(a,t?0:256,!1),a+=2,a+=2;for(let o=0;9>o;o++)s.setUint32(a,o===0||o===4||o===8?65536:0,!1),a+=4;return t?(s.setUint32(a,this.width<<16,!1),a+=4,s.setUint32(a,this.height<<16,!1)):(s.setUint32(a,0,!1),a+=4,s.setUint32(a,0,!1)),i}writeMdia(e,t,r,i=0){const s=[];s.push(this.writeMdhd(t)),s.push(this.writeHdlr(t)),s.push(this.writeMinf(e,t,r,i));const a=new Uint8Array(this.getTotalSize(s)+8);let o=8;for(const n of s)a.set(n,o),o+=n.byteLength;return new DataView(a.buffer,a.byteOffset,8).setUint32(0,a.byteLength,!1),this.writeString(a,4,"mdia"),a}writeMdhd(e){const t=e?this.timecodeScale:this.audioSampleRate,r=Math.floor(this.duration/1e3*t),i=new Uint8Array(32),s=new DataView(i.buffer,i.byteOffset,i.byteLength);let a=0;return s.setUint32(a,32,!1),a+=4,this.writeString(i,a,"mdhd"),a+=4,s.setUint32(a,0,!1),a+=4,s.setUint32(a,Math.floor(Date.now()/1e3+2082844800),!1),a+=4,s.setUint32(a,Math.floor(Date.now()/1e3+2082844800),!1),a+=4,s.setUint32(a,t,!1),a+=4,s.setUint32(a,r,!1),i}writeHdlr(e){const t=e?"vide":"soun",r=e?"VideoHandler":"SoundHandler",i=32+r.length+1,s=new Uint8Array(i),a=new DataView(s.buffer,s.byteOffset,s.byteLength);let o=0;a.setUint32(o,i,!1),o+=4,this.writeString(s,o,"hdlr"),o+=4,a.setUint32(o,0,!1),o+=4,a.setUint32(o,0,!1),o+=4,this.writeString(s,o,t),o+=4;for(let n=0;3>n;n++)a.setUint32(o,0,!1),o+=4;return this.writeString(s,o,r),s}writeMinf(e,t,r,i=0){const s=[];s.push(t?this.writeVmhd():this.writeSmhd()),s.push(this.writeDinf()),s.push(this.writeStbl(e,t,r,i));const a=new Uint8Array(this.getTotalSize(s)+8);let o=8;for(const n of s)a.set(n,o),o+=n.byteLength;return new DataView(a.buffer,a.byteOffset,8).setUint32(0,a.byteLength,!1),this.writeString(a,4,"minf"),a}writeVmhd(){const e=new Uint8Array(20),t=new DataView(e.buffer,e.byteOffset,e.byteLength);let r=0;return t.setUint32(r,20,!1),r+=4,this.writeString(e,r,"vmhd"),r+=4,t.setUint32(r,1,!1),r+=4,t.setUint16(r,0,!1),r+=2,t.setUint16(r,0,!1),r+=2,t.setUint16(r,0,!1),e}writeSmhd(){const e=new Uint8Array(16),t=new DataView(e.buffer,e.byteOffset,e.byteLength);let r=0;return t.setUint32(r,16,!1),r+=4,this.writeString(e,r,"smhd"),r+=4,t.setUint32(r,0,!1),r+=4,t.setUint16(r,0,!1),e}writeDinf(){const e=new Uint8Array(28),t=new DataView(e.buffer,e.byteOffset,e.byteLength);let r=0;t.setUint32(r,28,!1),r+=4,this.writeString(e,r,"dref"),r+=4,t.setUint32(r,0,!1),r+=4,t.setUint32(r,1,!1),r+=4;const i=new Uint8Array(12),s=new DataView(i.buffer,i.byteOffset,i.byteLength);s.setUint32(0,12,!1),this.writeString(i,4,"url "),s.setUint32(8,1,!1),e.set(i,r);const a=new Uint8Array(8+e.byteLength);return new DataView(a.buffer,a.byteOffset,8).setUint32(0,a.byteLength,!1),this.writeString(a,4,"dinf"),a.set(e,8),a}writeStbl(e,t,r,i=0){const s=[];s.push(this.writeStsd(t)),s.push(this.writeStts(e,t)),s.push(this.writeStsc(e)),s.push(this.writeStsz(e)),s.push(this.writeStco(r));const a=this.getMP4CodecString(this.videoCodec);if(t&&(a==="avc1"||a==="hev1")){const d=this.writeStss(e);d&&s.push(d);const l=this.writeCtts(e,i);l&&s.push(l)}const o=new Uint8Array(this.getTotalSize(s)+8);let n=8;for(const d of s)o.set(d,n),n+=d.byteLength;return new DataView(o.buffer,o.byteOffset,8).setUint32(0,o.byteLength,!1),this.writeString(o,4,"stbl"),o}writeStsd(e){let t;t=e?this.writeVideoSampleEntry():this.writeAudioSampleEntry();const r=16+t.byteLength,i=new Uint8Array(r),s=new DataView(i.buffer,i.byteOffset,i.byteLength);let a=0;return s.setUint32(a,r,!1),a+=4,this.writeString(i,a,"stsd"),a+=4,s.setUint32(a,0,!1),a+=4,s.setUint32(a,1,!1),a+=4,i.set(t,a),i}getMP4CodecString(e){const t=e.toLowerCase();return t.includes("avc")||t==="v_avc"||t==="v_mpeg4/iso/avc"?"avc1":t.includes("hevc")||t==="v_mpegh/iso/hevc"||t==="v_mpeg-h/iso/hevc"||t.startsWith("hev1")||t.startsWith("hvc1")?"hev1":t.includes("vp8")||t==="v_vp8"?"vp80":t.includes("vp9")||t==="v_vp9"?"vp09":e.length===4?e:(p.emit(`[MP4Muxer] Unknown codec ${e}, defaulting to 'avc1'`,"debug"),"avc1")}writeVideoSampleEntry(){const e=this.getMP4CodecString(this.videoCodec),t=e==="hev1";let r=null;e==="avc1"&&this.videoCodecPrivate?r=this.writeAvcCBox(this.videoCodecPrivate):t&&this.videoCodecPrivate&&(r=this.writeHvcCBox(this.videoCodecPrivate));const i=86+(r?r.byteLength:0),s=new Uint8Array(i),a=new DataView(s.buffer,s.byteOffset,s.byteLength);let o=0;return a.setUint32(o,i,!1),o+=4,this.writeString(s,o,e),o+=4,o+=6,a.setUint16(o,1,!1),o+=2,o+=16,a.setUint16(o,this.width,!1),o+=2,a.setUint16(o,this.height,!1),o+=2,a.setUint32(o,4718592,!1),o+=4,a.setUint32(o,4718592,!1),o+=4,a.setUint32(o,0,!1),o+=4,a.setUint16(o,1,!1),o+=2,o+=32,a.setUint16(o,24,!1),o+=2,a.setUint16(o,65535,!1),o+=2,r&&s.set(r,o),s}writeAvcCBox(e){const t=this.parseAvcCBox(e);t?t.valid||p.emit("[MP4Muxer] avcC missing SPS or PPS, video may not play correctly","debug"):p.emit("[MP4Muxer] Invalid avcC data, writing anyway","debug");const r=8+e.byteLength,i=new Uint8Array(r);return new DataView(i.buffer,i.byteOffset,8).setUint32(0,r,!1),this.writeString(i,4,"avcC"),i.set(e,8),i}writeHvcCBox(e){const t=8+e.byteLength,r=new Uint8Array(t);return new DataView(r.buffer,r.byteOffset,8).setUint32(0,t,!1),this.writeString(r,4,"hvcC"),r.set(e,8),r}writeAudioSampleEntry(){return this.audioCodec==="Opus"?this.writeOpusSampleEntry():this.writeMP4AudioSampleEntry()}writeOpusSampleEntry(){let e=null;this.audioCodecPrivate?e=this.writeDOpsBox(this.audioCodecPrivate):p.emit("[MP4Muxer] No Opus codec private data (dOps/OpusHead) - audio may not play correctly","debug");const t=36+(e?e.byteLength:0),r=new Uint8Array(t),i=new DataView(r.buffer,r.byteOffset,r.byteLength);let s=0;return i.setUint32(s,t,!1),s+=4,this.writeString(r,s,"Opus"),s+=4,s+=6,i.setUint16(s,1,!1),s+=2,i.setUint16(s,0,!1),s+=2,i.setUint16(s,0,!1),s+=2,i.setUint32(s,0,!1),s+=4,i.setUint16(s,this.audioChannels,!1),s+=2,i.setUint16(s,16,!1),s+=2,i.setUint16(s,0,!1),s+=2,i.setUint16(s,0,!1),s+=2,i.setUint32(s,3145728e3,!1),s+=4,e&&(r.set(e,s),s+=e.byteLength),r}writeMP4AudioSampleEntry(){let e=null;this.audioCodecPrivate?e=this.writeEsdsBox(this.audioCodecPrivate):p.emit("[MP4Muxer] No audio codec private data (esds) - audio may not play correctly","debug");const t=36+(e?e.byteLength:0),r=new Uint8Array(t),i=new DataView(r.buffer,r.byteOffset,r.byteLength);let s=0;return i.setUint32(s,t,!1),s+=4,this.writeString(r,s,"mp4a"),s+=4,s+=6,i.setUint16(s,1,!1),s+=2,i.setUint16(s,0,!1),s+=2,i.setUint16(s,0,!1),s+=2,i.setUint32(s,0,!1),s+=4,i.setUint16(s,this.audioChannels,!1),s+=2,i.setUint16(s,16,!1),s+=2,i.setUint16(s,0,!1),s+=2,i.setUint16(s,0,!1),s+=2,i.setUint32(s,65536*this.audioSampleRate,!1),s+=4,e&&(r.set(e,s),s+=e.byteLength),r}writeEsdsBox(e){const t=e,r=t.byteLength,i=15+(2+r),s=5+i+3,a=8+(4+s),o=new Uint8Array(a),n=new DataView(o.buffer,o.byteOffset,o.byteLength);let d=0;return n.setUint32(d,a,!1),d+=4,this.writeString(o,d,"esds"),d+=4,n.setUint32(d,0,!1),d+=4,o[d++]=3,o[d++]=s-2,n.setUint16(d,0,!1),d+=2,o[d++]=0,o[d++]=4,o[d++]=i-2,o[d++]=64,o[d++]=21,n.setUint8(d++,0),n.setUint16(d,0,!1),d+=2,n.setUint32(d,128e3,!1),d+=4,n.setUint32(d,128e3,!1),d+=4,o[d++]=5,o[d++]=r,o.set(t,d),d+=r,o[d++]=6,o[d++]=1,o[d++]=2,o}writeDOpsBox(e){let t;t=19>e.length||e[0]!==79||e[1]!==112||e[2]!==117||e[3]!==115||e[4]!==72||e[5]!==101||e[6]!==97||e[7]!==100?e:e.slice(8);const r=8+t.byteLength,i=new Uint8Array(r);return new DataView(i.buffer,i.byteOffset,8).setUint32(0,r,!1),this.writeString(i,4,"dOps"),i.set(t,8),i}writeStts(e,t){if(e.length===0){const l=new Uint8Array(16),c=new DataView(l.buffer,l.byteOffset,l.byteLength);let h=0;return c.setUint32(h,16,!1),h+=4,this.writeString(l,h,"stts"),h+=4,c.setUint32(h,0,!1),h+=4,c.setUint32(h,0,!1),l}const r=t?this.timecodeScale:this.audioSampleRate,i=[];for(let d=0;e.length>d;d++){let l;l=t||this.audioCodec!=="mp4a"&&this.audioCodec!=="A_AAC"?Math.floor((e[d].duration||0)/1e3*r):1024,i.length>0&&i[i.length-1].sampleDuration===l?i[i.length-1].sampleCount++:i.push({sampleCount:1,sampleDuration:l})}const s=16+8*i.length,a=new Uint8Array(s),o=new DataView(a.buffer,a.byteOffset,a.byteLength);let n=0;o.setUint32(n,s,!1),n+=4,this.writeString(a,n,"stts"),n+=4,o.setUint32(n,0,!1),n+=4,o.setUint32(n,i.length,!1),n+=4;for(const d of i)o.setUint32(n,d.sampleCount,!1),n+=4,o.setUint32(n,d.sampleDuration,!1),n+=4;return a}writeStsc(e){const t=16+(e.length>0?12:0),r=new Uint8Array(t),i=new DataView(r.buffer,r.byteOffset,r.byteLength);let s=0;return i.setUint32(s,t,!1),s+=4,this.writeString(r,s,"stsc"),s+=4,i.setUint32(s,0,!1),s+=4,e.length>0?(i.setUint32(s,1,!1),s+=4,i.setUint32(s,1,!1),s+=4,i.setUint32(s,e.length,!1),s+=4,i.setUint32(s,1,!1)):i.setUint32(s,0,!1),r}writeStsz(e){const t=20+4*e.length,r=new Uint8Array(t),i=new DataView(r.buffer,r.byteOffset,r.byteLength);let s=0;i.setUint32(s,t,!1),s+=4,this.writeString(r,s,"stsz"),s+=4,i.setUint32(s,0,!1),s+=4,i.setUint32(s,0,!1),s+=4,i.setUint32(s,e.length,!1),s+=4;for(const a of e)i.setUint32(s,a.data.byteLength,!1),s+=4;return r}writeStco(e){const t=new Uint8Array(20),r=new DataView(t.buffer,t.byteOffset,t.byteLength);let i=0;return r.setUint32(i,20,!1),i+=4,this.writeString(t,i,"stco"),i+=4,r.setUint32(i,0,!1),i+=4,r.setUint32(i,1,!1),i+=4,r.setUint32(i,e,!1),t}writeStss(e){const t=this.getMP4CodecString(this.videoCodec)==="hev1",r=[];for(let n=0;e.length>n;n++){const d=e[n];if(t)d.isKeyFrame&&r.push(n+1);else if(d.data.byteLength>this.nalLengthSize){let l=!1,c=0;for(;d.data.byteLength>c+this.nalLengthSize;){const h=new DataView(d.data.buffer,d.data.byteOffset+c,this.nalLengthSize);let m=0;if(m=this.nalLengthSize===4?h.getUint32(0,!1):this.nalLengthSize===2?h.getUint16(0,!1):h.getUint8(0),c+this.nalLengthSize+m>d.data.byteLength)break;const u=d.data.slice(c+this.nalLengthSize,c+this.nalLengthSize+m);this.getNALUnitType(u)===5&&(l=!0),c+=this.nalLengthSize+m}l&&r.push(n+1)}}if(r.length===0)return p.emit("[MP4Muxer] No keyframes found in stream - video may not be seekable","debug"),null;const i=16+4*r.length,s=new Uint8Array(i),a=new DataView(s.buffer,s.byteOffset,s.byteLength);let o=0;a.setUint32(o,i,!1),o+=4,this.writeString(s,o,"stss"),o+=4,a.setUint32(o,0,!1),o+=4,a.setUint32(o,r.length,!1),o+=4;for(const n of r)a.setUint32(o,n,!1),o+=4;return s}writeCtts(e,t=0){const r=[];let i,s=0,a=0,o=!1;for(const h of e){const m=Math.round(h.timestamp/1e3*this.timecodeScale)-a+t;m!==0&&(o=!0),a+=Math.floor((h.duration||0)/1e3*this.timecodeScale),i===void 0?(i=m,s=1):m===i?s++:(r.push({sampleCount:s,sampleOffset:i}),i=m,s=1)}if(s>0&&i!==void 0&&r.push({sampleCount:s,sampleOffset:i}),!o||r.length===0)return null;const n=16+8*r.length,d=new Uint8Array(n),l=new DataView(d.buffer,d.byteOffset,d.byteLength);let c=0;l.setUint32(c,n,!1),c+=4,this.writeString(d,c,"ctts"),c+=4,l.setUint32(c,0,!1),c+=4,l.setUint32(c,r.length,!1),c+=4;for(const h of r)l.setUint32(c,h.sampleCount,!1),c+=4,l.setUint32(c,h.sampleOffset,!1),c+=4;return d}writeMvex(){const e=new Uint8Array(16),t=new DataView(e.buffer,e.byteOffset,e.byteLength);let r=0;return t.setUint32(r,16,!1),r+=4,this.writeString(e,r,"mvex"),r+=4,t.setUint32(r,0,!1),e}writeMediaDataBox(e,t){let r=8;for(const a of e)r+=a.data.byteLength;for(const a of t)r+=a.data.byteLength;const i=new Uint8Array(r);let s=0;new DataView(i.buffer,i.byteOffset,8).setUint32(s,r,!1),s+=4,this.writeString(i,s,"mdat"),s=8;for(const a of e)i.set(a.data,s),s+=a.data.byteLength;for(const a of t)i.set(a.data,s),s+=a.data.byteLength;return i}writeUdta(){const e=new TextEncoder().encode("Created with Videolab"),t=16+e.byteLength,r=new Uint8Array(t),i=new DataView(r.buffer,r.byteOffset,r.byteLength);i.setUint32(0,t,!1),this.writeString(r,4,"data"),i.setUint32(8,1,!1),i.setUint32(12,0,!1),r.set(e,16);const s=8+r.byteLength,a=new Uint8Array(s);new DataView(a.buffer,a.byteOffset,a.byteLength).setUint32(0,s,!1),a[4]=169,a[5]=116,a[6]=111,a[7]=111,a.set(r,8);const o=8+a.byteLength,n=new Uint8Array(o);new DataView(n.buffer,n.byteOffset,n.byteLength).setUint32(0,o,!1),this.writeString(n,4,"ilst"),n.set(a,8);const d=new Uint8Array(33),l=new DataView(d.buffer,d.byteOffset,d.byteLength);l.setUint32(0,33,!1),this.writeString(d,4,"hdlr"),l.setUint32(8,0,!1),l.setUint32(12,0,!1),this.writeString(d,16,"mdir");const c=12+d.byteLength+n.byteLength,h=new Uint8Array(c),m=new DataView(h.buffer,h.byteOffset,h.byteLength);m.setUint32(0,c,!1),this.writeString(h,4,"meta"),m.setUint32(8,0,!1),h.set(d,12),h.set(n,12+d.byteLength);const u=8+h.byteLength,f=new Uint8Array(u);return new DataView(f.buffer,f.byteOffset,f.byteLength).setUint32(0,u,!1),this.writeString(f,4,"udta"),f.set(h,8),f}writeString(e,t,r){for(let i=0;Math.min(4,r.length)>i;i++)e[t+i]=r.charCodeAt(i)}getTotalSize(e){return e.reduce((t,r)=>t+r.byteLength,0)}parseAvcCBox(e){if(7>e.length)return null;const t=e[0],r=e[1],i=e[2],s=e[3],a=1+(3&e[4]),o=31&e[5];let n=6,d=0;for(let l=0;o>l;l++){if(n+2>e.length)return null;n+=2+(e[n]<<8|e[n+1])}return e.length>n&&(d=e[n]),{configurationVersion:t,profile:r,profileCompatibility:i,level:s,nalLengthSize:a,spsCount:o,ppsCount:d,valid:o>0&&d>0}}getNALUnitType(e){return e.length===0?0:31&e[0]}},pi=class{constructor(e){y(this,"decoder",null);y(this,"config");y(this,"decodedFrames",new Map);y(this,"requiresKeyframeAfterConfigure",!1);y(this,"seenFirstKeyframe",!1);y(this,"pendingDecodes",new Set);this.config=e,this.requiresKeyframeAfterConfigure=e.requiresKeyframeAfterConfigure??!1}async initialize(){if(!this.decoder)try{let e=[];this.config.codecType==="vp9"?(e=[this.config.codec,"vp09.00.10.08","vp09.00.20.08","vp09.00.30.08"],e=[...new Set(e)]):e=[this.config.codec];let t=null;for(const i of e)try{const s={codec:i,codedWidth:this.config.width,codedHeight:this.config.height,description:this.config.description};if(!(await VideoDecoder.isConfigSupported(s)).supported)continue;const a={codec:i,codedWidth:this.config.width,codedHeight:this.config.height,description:this.config.description,...Se(this.config.codecType)&&{optimizeForLatency:!0}};return this.decoder=new VideoDecoder({output:this.handleDecodedFrame.bind(this),error(o){p.emit("Frame decoder error: "+o.message,"error")}}),void this.decoder.configure(a)}catch(s){t=s;continue}const r=`Codec ${this.config.codec} is not supported by this browser`;throw p.emit(r,"error"),t||Error(r)}catch(e){const t=Ee(e);throw p.emit("Failed to initialize frame decoder: "+t,"error"),e}}async decodeFrame(e,t,r){if(this.decoder||await this.initialize(),this.requiresKeyframeAfterConfigure&&!this.seenFirstKeyframe){if(!r)throw Error(`Decoder requires a keyframe after configure(). Frame at ${t}ms is not a keyframe.`);this.seenFirstKeyframe=!0}const i=performance.now();return new Promise((s,a)=>{const o=setTimeout(()=>{const d=performance.now()-i;this.pendingDecodes.delete(t),p.emit(`Frame decode timeout after ${Math.round(d)}ms at ${t}ms`,"error"),a(Error(`Frame decoding timeout for timestamp ${t}ms (keyframe=${r}) after ${d}ms`))},3e4),n=()=>{const d=this.decodedFrames.get(t);d?(clearTimeout(o),this.decodedFrames.delete(t),this.pendingDecodes.delete(t),s(d)):requestAnimationFrame(n)};try{if(!this.decoder||this.decoder.state==="closed")throw Error("Decoder is closed");const d=new EncodedVideoChunk({type:r?"key":"delta",timestamp:t,data:e});this.pendingDecodes.add(t),this.decoder.decode(d),requestAnimationFrame(n)}catch(d){clearTimeout(o),this.pendingDecodes.delete(t);const l=Ee(d);p.emit(`Failed to decode frame at ${t}ms: ${l}`,"error"),a(Error(`Failed to decode frame at ${t}ms: ${l}`))}})}handleDecodedFrame(e){const t=e.timestamp;createImageBitmap(e).then(r=>{let i=null;for(const s of this.pendingDecodes)if(1>Math.abs(s-t)){i=s;break}this.decodedFrames.set(i!==null?i:t,r)}).catch(r=>{p.emit(`Failed to create bitmap from frame at ${t}ms: ${r.message}`,"error")}).finally(()=>{e.close()})}close(){this.decoder&&(this.decoder.close(),this.decoder=null),this.decodedFrames.clear()}},gi=class{constructor(e,t){y(this,"decoder",null);y(this,"encoder",null);y(this,"decodedFrames",[]);y(this,"encodedFrames",[]);y(this,"isInitialized",!1);y(this,"isEncoderInitialized",!1);y(this,"isClosed",!1);y(this,"bitmapPromises",[]);y(this,"codedWidth");y(this,"codedHeight");this.codedWidth=e||1920,this.codedHeight=t||1080}async initialize(){if(!this.isInitialized)try{if(!("VideoDecoder"in window))throw Error("WebCodecs API not supported in this browser");const e={codec:"vp8",codedWidth:this.codedWidth,codedHeight:this.codedHeight};if(this.decoder=new VideoDecoder({output:this.handleDecodedFrame.bind(this),error:t=>{p.emit("VP8 decoder error: "+t.message,"error"),this.isClosed=!0}}),!(await VideoDecoder.isConfigSupported(e)).supported)throw Error("VP8 codec not supported by this browser");this.decoder.configure(e),this.isInitialized=!0}catch(e){throw p.emit("Failed to initialize VP8 decoder: "+(e instanceof Error?e.message:e+""),"error"),e}}isUsable(){return!this.isClosed&&this.isInitialized&&this.decoder!==null}async decodeFrame(e,t,r,i,s){if(!this.decoder)throw Error("Decoder not initialized");if(this.isClosed)throw Error("Decoder has been closed");try{const a=new EncodedVideoChunk({type:r?"key":"delta",timestamp:Math.round(1e3*t),duration:Math.round(1e3*(s||33)),data:e});this.decoder.decode(a)}catch(a){throw a instanceof Error&&a.message&&a.message.includes("closed codec")&&(this.isClosed=!0),p.emit("Failed to decode VP8 frame: "+(a instanceof Error?a.message:a+""),"error"),a}}async flush(){if(this.decoder)try{await this.decoder.flush()}catch(e){p.emit("Failed to flush VP8 decoder: "+(e instanceof Error?e.message:e+""),"error")}await Promise.all(this.bitmapPromises)}getDecodedFrames(){return this.decodedFrames}clearFrames(){this.decodedFrames=[]}isFrameDisplayable(){return!0}handleDecodedFrame(e){const t=e.timestamp/1e3,r=createImageBitmap(e).then(i=>{0>t?i.close():this.decodedFrames.push({bitmap:i,timestamp:t}),e.close()}).catch(i=>{p.emit("Failed to create bitmap from VP8 frame: "+(i instanceof Error?i.message:i+""),"error"),e.close()});this.bitmapPromises.push(r)}async initializeEncoder(e){if(!this.isEncoderInitialized)try{if(!("VideoEncoder"in window))throw Error("WebCodecs VideoEncoder API not supported in this browser");const t={codec:"vp8",width:e.width,height:e.height,displayWidth:e.width,displayHeight:e.height,bitrate:e.bitrate||25e5,framerate:e.framerate||30};if(this.encoder=new VideoEncoder({output:r=>{const i={data:new Uint8Array(r.byteLength),timestamp:r.timestamp/1e3,isKeyFrame:r.type==="key",duration:r.duration?r.duration/1e3:33.33};r.copyTo(i.data),this.encodedFrames.push(i)},error:r=>{p.emit("VP8 encoder error: "+r.message,"error"),this.isEncoderInitialized=!1}}),!(await VideoEncoder.isConfigSupported(t)).supported)throw Error("VP8 encoding not supported by this browser");this.encoder.configure(t),this.isEncoderInitialized=!0}catch(t){throw p.emit("Failed to initialize VP8 encoder: "+(t instanceof Error?t.message:t+""),"error"),t}}isEncoderReady(){return this.isEncoderInitialized&&this.encoder!==null&&this.encoder.state==="configured"}async encodeFrame(e,t,r=!1){if(!this.encoder)throw Error("Encoder not initialized");try{this.encoder.encode(e,{keyFrame:r})}catch(i){throw p.emit("Failed to encode VP8 frame: "+(i instanceof Error?i.message:i+""),"error"),i}}async flushEncoder(){if(this.encoder&&this.isEncoderInitialized)try{await this.encoder.flush()}catch(e){p.emit("Failed to flush VP8 encoder: "+(e instanceof Error?e.message:e+""),"error")}}getEncodedFrames(){return this.encodedFrames}getCodecPrivateData(){return null}close(){if(!this.isClosed){if(this.decoder&&this.decoder.state!=="closed"){try{this.decoder.close()}catch{}this.decoder=null}if(this.encoder&&this.encoder.state!=="closed"){try{this.encoder.close()}catch{}this.encoder=null}this.decodedFrames=[],this.encodedFrames=[],this.bitmapPromises=[],this.isInitialized=!1,this.isEncoderInitialized=!1,this.isClosed=!0}}},vi=class{constructor(e,t){y(this,"decoder",null);y(this,"encoder",null);y(this,"decodedFrames",[]);y(this,"encodedFrames",[]);y(this,"isInitialized",!1);y(this,"isEncoderInitialized",!1);y(this,"isClosed",!1);y(this,"bitmapPromises",[]);y(this,"configuredWidth",0);y(this,"configuredHeight",0);y(this,"frameDisplayabilityMap",new Map);y(this,"submittedFrameTimestamps",new Set);y(this,"outputFrameTimestamps",new Set);this.configuredWidth=e||1280,this.configuredHeight=t||720}async initialize(){if(!this.isInitialized)try{if(!("VideoDecoder"in window))throw Error("WebCodecs API not supported in this browser");const e=["vp09.00.10.08","vp09.00.20.08","vp09.00.30.08","vp09.00.40.08","vp09.02.10.08","vp09.02.20.08"];let t=null;for(const i of e)try{const s={codec:i,codedWidth:this.configuredWidth,codedHeight:this.configuredHeight};if(!(await VideoDecoder.isConfigSupported(s)).supported)continue;return this.decoder=new VideoDecoder({output:this.handleDecodedFrame.bind(this),error:a=>{p.emit("VP9 decoder error: "+a.message,"error"),this.isClosed=!0}}),this.decoder.configure(s),void(this.isInitialized=!0)}catch(s){t=s;continue}const r="No VP9 codec variant supported by this browser";throw p.emit(r,"error"),t||Error(r)}catch(e){throw p.emit("Failed to initialize VP9 decoder: "+(e instanceof Error?e.message:e+""),"error"),e}}isUsable(){return!this.isClosed&&this.isInitialized&&this.decoder!==null}async decodeFrame(e,t,r,i=!0,s){if(!this.decoder)throw Error("Decoder not initialized");if(this.isClosed)throw Error("Decoder has been closed");try{const a=Math.round(100*t);this.frameDisplayabilityMap.set(a,i),this.submittedFrameTimestamps.add(a);const o=new EncodedVideoChunk({type:r?"key":"delta",timestamp:Math.round(1e3*t),duration:Math.round(1e3*(s||33)),data:e});this.decoder.decode(o)}catch(a){throw p.emit(`Failed to decode VP9 ${r?"key":"delta"} frame at ${t}ms: ${a instanceof Error?a.message:a+""}`,"error"),a}}async flush(){if(this.decoder)try{await this.decoder.flush()}catch(e){p.emit("Failed to flush VP9 decoder: "+(e instanceof Error?e.message:e+""),"error")}await Promise.all(this.bitmapPromises)}getDecodedFrames(){return this.decodedFrames}clearFrames(){this.decodedFrames=[],this.frameDisplayabilityMap.clear(),this.submittedFrameTimestamps.clear(),this.outputFrameTimestamps.clear()}isFrameDisplayable(e){return this.outputFrameTimestamps.has(Math.round(100*e))}getSubmittedTimestamps(){return Array.from(this.submittedFrameTimestamps).map(e=>e/100)}getOutputTimestamps(){return Array.from(this.outputFrameTimestamps).map(e=>e/100)}handleDecodedFrame(e){const t=e.timestamp/1e3;this.outputFrameTimestamps.add(Math.round(100*t));const r=createImageBitmap(e).then(i=>{0>t?i.close():this.decodedFrames.push({bitmap:i,timestamp:t,isDisplayable:!0})}).catch(i=>{p.emit("Failed to create bitmap from VP9 frame: "+(i instanceof Error?i.message:i+""),"error")});this.bitmapPromises.push(r),e.close()}async initializeEncoder(e){if(!this.isEncoderInitialized)try{if(!("VideoEncoder"in window))throw Error("WebCodecs VideoEncoder API not supported in this browser");const t={codec:"vp09.00.41.08",width:e.width,height:e.height,displayWidth:e.width,displayHeight:e.height,bitrate:e.bitrate||25e5,framerate:e.framerate||30};if(this.encoder=new VideoEncoder({output:r=>{const i={data:new Uint8Array(r.byteLength),timestamp:r.timestamp/1e3,isKeyFrame:r.type==="key",duration:r.duration?r.duration/1e3:33.33};r.copyTo(i.data),this.encodedFrames.push(i)},error:r=>{p.emit("VP9 encoder error: "+r.message,"error"),this.isEncoderInitialized=!1}}),!(await VideoEncoder.isConfigSupported(t)).supported)throw Error("VP9 encoding not supported by this browser");this.encoder.configure(t),this.isEncoderInitialized=!0}catch(t){throw p.emit("Failed to initialize VP9 encoder: "+(t instanceof Error?t.message:t+""),"error"),t}}isEncoderReady(){return this.isEncoderInitialized&&this.encoder!==null&&this.encoder.state==="configured"}async encodeFrame(e,t,r=!1){if(!this.encoder)throw Error("Encoder not initialized");try{this.encoder.encode(e,{keyFrame:r})}catch(i){throw p.emit("Failed to encode VP9 frame: "+(i instanceof Error?i.message:i+""),"error"),i}}async flushEncoder(){if(this.encoder&&this.isEncoderInitialized)try{await this.encoder.flush()}catch(e){p.emit("Failed to flush VP9 encoder: "+(e instanceof Error?e.message:e+""),"error")}}getEncodedFrames(){return this.encodedFrames}getCodecPrivateData(){return null}close(){if(!this.isClosed){if(this.decoder&&this.decoder.state!=="closed")try{this.decoder.close()}catch{}if(this.encoder&&this.encoder.state!=="closed"){try{this.encoder.close()}catch{}this.encoder=null}this.decodedFrames=[],this.encodedFrames=[],this.frameDisplayabilityMap.clear(),this.bitmapPromises=[],this.isInitialized=!1,this.isEncoderInitialized=!1,this.isClosed=!0}}},wi=class{constructor(e,t,r){y(this,"decoder",null);y(this,"encoder",null);y(this,"decodedFrames",[]);y(this,"encodedFrames",[]);y(this,"codecPrivate",null);y(this,"spsData",null);y(this,"ppsData",null);y(this,"firstFrameProcessed",!1);y(this,"nalLengthSize",4);y(this,"consecutiveErrors",0);y(this,"isDecoderClosed",!1);y(this,"pendingOutputCallbacks",0);y(this,"isEncoderInitialized",!1);y(this,"decodeOrderTimestamps",[]);y(this,"codedWidth");y(this,"codedHeight");this.codecPrivate=e||null,this.codedWidth=t||1920,this.codedHeight=r||1080,e&&this.extractSPSPPS(e)}extractSPSPPS(e){this.nalLengthSize=1+(3&e[4]);let t=5;if(t>=e.length)return;const r=31&e[t];t++;for(let s=0;r>s&&e.length>t&&e.length>=t+2;s++){const a=e[t]<<8|e[t+1];if(t+=2,t+a>e.length)break;s===0&&(this.spsData=e.slice(t,t+a)),t+=a}if(t>=e.length)return;const i=31&e[t];t++;for(let s=0;i>s&&e.length>t&&e.length>=t+2;s++){const a=e[t]<<8|e[t+1];if(t+=2,t+a>e.length)break;s===0&&(this.ppsData=e.slice(t,t+a)),t+=a}}async initialize(){try{const e=this.codecPrivate?this.buildCodecString(this.codecPrivate):"avc1.42001f",t=e.toLowerCase().startsWith("avc1.64"),r=!t;t&&p.emit(`H.264 High Profile CABAC detected (${e})`,"debug");const i={codec:e,codedWidth:this.codedWidth,codedHeight:this.codedHeight,...this.codecPrivate&&{description:this.codecPrivate},...r&&{optimizeForLatency:!0}};this.codecPrivate||p.emit("H.264 decoder initialized without AVCC data - may have issues with inter-frames","debug"),this.decoder=new VideoDecoder({output:s=>{this.pendingOutputCallbacks++;const a=s.timestamp/1e3;try{createImageBitmap(s).then(o=>{0>a?o.close():this.decodedFrames.push({bitmap:o,timestamp:a}),this.consecutiveErrors=0}).catch(o=>{p.emit(`Failed to create bitmap from H.264 frame at ${a}ms: ${o instanceof Error?o.message:o+""}`,"error")}).finally(()=>{this.pendingOutputCallbacks--;try{s.close()}catch{}})}catch(o){p.emit(`H.264 decoder error at ${a}ms: ${o instanceof Error?o.message:o+""}`,"error"),this.pendingOutputCallbacks--;try{s.close()}catch{}}},error:s=>{this.consecutiveErrors++,this.consecutiveErrors!==1&&s.name!=="EncodingError"||p.emit(`H.264 decoder error: ${s.message} (name: ${s.name})`,"error"),s.name==="EncodingError"?this.isDecoderClosed=!0:this.consecutiveErrors>5&&(this.isDecoderClosed=!0,p.emit(`H.264 decoder closed after ${this.consecutiveErrors} consecutive errors`,"warn"))}}),await this.decoder.configure(i)}catch(e){throw p.emit("Failed to initialize H.264 decoder: "+(e instanceof Error?e.message:e+""),"error"),e}}buildCodecString(e){if(4>e.length)return"avc1.42001f";const t=e[2],r=e[3];return`avc1.${e[1].toString(16).padStart(2,"0")}${t.toString(16).padStart(2,"0")}${r.toString(16).padStart(2,"0")}`}extractSPSPPSFromFrame(e){let t=0;for(;e.length>=t+this.nalLengthSize;){let r=0;for(let a=0;this.nalLengthSize>a;a++)r=r<<8|e[t+a];if(r>e.length-t-this.nalLengthSize||r>1e6||(t+=this.nalLengthSize,t+r>e.length))break;const i=e.slice(t,t+r),s=31&i[0];s!==7||this.spsData?s!==8||this.ppsData||(this.ppsData=i):this.spsData=i,t+=r}}prependSPSPPS(e){if(!this.spsData||!this.ppsData)return e;let t=0,r=!1,i=!1;for(;e.length>=t+this.nalLengthSize;){let o=0;for(let d=0;this.nalLengthSize>d;d++)o=o<<8|e[t+d];if(o>e.length-t-this.nalLengthSize||(t+=this.nalLengthSize,t+o>e.length))break;const n=31&e[t];n===7&&(r=!0),n===8&&(i=!0),t+=o}if(r&&i)return e;const s=new Uint8Array(4+this.spsData.length+4+this.ppsData.length+e.length);let a=0;return s[a++]=0,s[a++]=0,s[a++]=0,s[a++]=this.spsData.length,s.set(this.spsData,a),a+=this.spsData.length,s[a++]=0,s[a++]=0,s[a++]=0,s[a++]=this.ppsData.length,s.set(this.ppsData,a),a+=this.ppsData.length,s.set(e,a),s}isUsable(){return!this.isDecoderClosed&&this.decoder!==null&&3>=this.consecutiveErrors}async decodeFrame(e,t,r,i=!0,s){if(!this.decoder)throw Error("H264Decoder not initialized");if(this.isDecoderClosed)throw Error("H264Decoder is closed");if(50>=this.consecutiveErrors)try{if(1>e.length)return;this.extractSPSPPSFromFrame(e);let a=e;if(!r&&this.firstFrameProcessed&&(a=this.prependSPSPPS(e)),1>a.length)return;const o=new EncodedVideoChunk({type:r?"key":"delta",timestamp:1e3*t,duration:1e3*(s||33),data:a});for(this.decodeOrderTimestamps.push(t);this.decoder&&this.decoder.decodeQueueSize>30;)await new Promise(n=>setTimeout(n,1));if(!this.decoder)throw Error("Decoder became null");try{if(!this.decoder||this.isDecoderClosed)throw Error("Decoder is closed or uninitialized");await this.decoder.decode(o),this.consecutiveErrors=0,!this.firstFrameProcessed&&r&&(this.firstFrameProcessed=!0)}catch(n){this.consecutiveErrors++;const{errorName:d,errorMessage:l}=this.extractErrorInfo(n);this.consecutiveErrors>10?this.consecutiveErrors===11&&p.emit("H.264 decode errors continue (suppressing further messages)...","warn"):p.emit(`H.264 decode error at ${t}ms (${r?"keyframe":"delta"}): ${l} (name: ${d})`,"error"),d==="InvalidStateError"&&(this.isDecoderClosed=!0),this.consecutiveErrors>5&&(this.isDecoderClosed=!0)}}catch(a){this.consecutiveErrors++,p.emit(`Unexpected H.264 decode error at ${t}ms: ${a instanceof Error?a.message:a+""}`,"error")}}async flush(){if(this.decoder)try{let e=0;const t=100,r=10;for(;this.decoder.decodeQueueSize>0&&t>e;)await new Promise(i=>setTimeout(i,r)),e+=r;if(this.decoder)try{await this.decoder.flush(),e=0;const i=1e4,s=100;for(;this.pendingOutputCallbacks>0&&i>e;)await new Promise(a=>setTimeout(a,s)),e+=s}catch(i){const{errorName:s,errorMessage:a}=this.extractErrorInfo(i);if(s!=="InvalidStateError")throw p.emit("H.264 flush error: "+a,"warn"),i;{let o=0;const n=5e3;for(;this.pendingOutputCallbacks>0&&n>o;)await new Promise(d=>setTimeout(d,1)),o++}}}catch(e){const{errorName:t,errorMessage:r}=this.extractErrorInfo(e);t==="InvalidStateError"||t==="EncodingError"?this.isDecoderClosed=!0:p.emit("H.264 flush error: "+r,"warn")}}getDecodedFrames(){return this.decodedFrames}clearFrames(){this.decodedFrames=[],this.decodeOrderTimestamps=[]}isFrameDisplayable(){return!0}extractErrorInfo(e){const t=e instanceof Error?e:Error(e+"");return{errorName:t.name||"Unknown",errorMessage:t.message||e+""}}resetDecoder(){this.decoder=null,this.isDecoderClosed=!1,this.pendingOutputCallbacks=0,this.decodedFrames=[],this.spsData&&this.ppsData||(this.firstFrameProcessed=!1)}async initializeEncoder(e){if(!this.isEncoderInitialized)try{if(!("VideoEncoder"in window))throw Error("WebCodecs VideoEncoder API not supported in this browser");const t={codec:"avc1.640029",width:e.width,height:e.height,displayWidth:e.width,displayHeight:e.height,bitrate:e.bitrate||25e5,framerate:e.framerate||30};if(this.encoder=new VideoEncoder({output:r=>{const i={data:new Uint8Array(r.byteLength),timestamp:r.timestamp/1e3,isKeyFrame:r.type==="key",duration:r.duration?r.duration/1e3:33.33};r.copyTo(i.data),this.encodedFrames.push(i)},error:r=>{p.emit("H.264 encoder error: "+r.message,"error"),this.isEncoderInitialized=!1}}),!(await VideoEncoder.isConfigSupported(t)).supported)throw Error("H.264 encoding not supported by this browser");this.encoder.configure(t),this.isEncoderInitialized=!0}catch(t){throw p.emit("Failed to initialize H.264 encoder: "+(t instanceof Error?t.message:t+""),"error"),t}}isEncoderReady(){return this.isEncoderInitialized&&this.encoder!==null&&this.encoder.state==="configured"}async encodeFrame(e,t,r=!1){if(!this.encoder)throw Error("Encoder not initialized");try{this.encoder.encode(e,{keyFrame:r})}catch(i){throw p.emit("Failed to encode H.264 frame: "+(i instanceof Error?i.message:i+""),"error"),i}}async flushEncoder(){if(this.encoder&&this.isEncoderInitialized)try{await this.encoder.flush()}catch(e){p.emit("Failed to flush H.264 encoder: "+(e instanceof Error?e.message:e+""),"error")}}getEncodedFrames(){return this.encodedFrames}getCodecPrivateData(){return this.codecPrivate}close(){if(this.decoder&&!this.isDecoderClosed)try{this.decoder.close()}catch{}if(this.encoder&&this.encoder.state!=="closed"){try{this.encoder.close()}catch{}this.encoder=null}this.isDecoderClosed=!0,this.isEncoderInitialized=!1,this.decodedFrames=[],this.encodedFrames=[]}},bi=class{constructor(e,t,r,i){y(this,"decoder",null);y(this,"decodedFrames",[]);y(this,"codecPrivate",null);y(this,"webCodecsCodec");y(this,"consecutiveErrors",0);y(this,"isDecoderClosed",!1);y(this,"pendingOutputCallbacks",0);y(this,"codedWidth");y(this,"codedHeight");this.codecPrivate=e||null,this.webCodecsCodec=t||he("V_MPEGH/ISO/HEVC",e),this.codedWidth=r||1920,this.codedHeight=i||1080}async initialize(){try{const e={codec:this.webCodecsCodec,codedWidth:this.codedWidth,codedHeight:this.codedHeight,...this.codecPrivate&&{description:this.codecPrivate}};this.decoder=new VideoDecoder({output:t=>{this.pendingOutputCallbacks++;const r=t.timestamp/1e3;createImageBitmap(t).then(i=>{0>r?i.close():this.decodedFrames.push({bitmap:i,timestamp:r}),this.consecutiveErrors=0}).catch(i=>{p.emit(`Failed to create bitmap from H.265 frame at ${r}ms: ${i instanceof Error?i.message:i+""}`,"error")}).finally(()=>{this.pendingOutputCallbacks--;try{t.close()}catch{}})},error:t=>{this.consecutiveErrors++,this.consecutiveErrors!==1&&t.name!=="EncodingError"||p.emit(`H.265 decoder error: ${t.message} (name: ${t.name})`,"error"),(t.name==="EncodingError"||this.consecutiveErrors>5)&&(this.isDecoderClosed=!0)}}),await this.decoder.configure(e),p.emit("H.265 decoder initialized: "+this.webCodecsCodec,"debug")}catch(e){throw p.emit("Failed to initialize H.265 decoder: "+(e instanceof Error?e.message:e+""),"error"),e}}isUsable(){return!this.isDecoderClosed&&this.decoder!==null&&3>=this.consecutiveErrors}async decodeFrame(e,t,r,i=!0,s){if(!this.decoder)throw Error("H265Decoder not initialized");if(this.isDecoderClosed)throw Error("H265Decoder is closed");if(50>=this.consecutiveErrors&&e.length>=1)try{const a=new EncodedVideoChunk({type:r?"key":"delta",timestamp:1e3*t,duration:1e3*(s||33),data:e});for(;this.decoder&&this.decoder.decodeQueueSize>30;)await new Promise(o=>setTimeout(o,1));if(!this.decoder||this.isDecoderClosed)throw Error("Decoder unavailable");await this.decoder.decode(a),this.consecutiveErrors=0}catch(a){this.consecutiveErrors++;const o=a instanceof Error?a:Error(a+"");this.consecutiveErrors>10||p.emit(`H.265 decode error at ${t}ms (${r?"keyframe":"delta"}): ${o.message}`,"error"),o.name==="InvalidStateError"&&(this.isDecoderClosed=!0),this.consecutiveErrors>5&&(this.isDecoderClosed=!0)}}async flush(){if(this.decoder)try{let e=0;for(;this.decoder.decodeQueueSize>0&&100>e;)await new Promise(t=>setTimeout(t,10)),e+=10;if(this.decoder)try{for(await this.decoder.flush(),e=0;this.pendingOutputCallbacks>0&&1e4>e;)await new Promise(t=>setTimeout(t,100)),e+=100}catch(t){const r=t instanceof Error?t:Error(t+"");r.name!=="InvalidStateError"&&p.emit("H.265 flush error: "+r.message,"warn")}}catch(e){const t=e instanceof Error?e:Error(e+"");t.name==="InvalidStateError"||t.name==="EncodingError"?this.isDecoderClosed=!0:p.emit("H.265 flush error: "+t.message,"warn")}}getDecodedFrames(){return this.decodedFrames}clearFrames(){this.decodedFrames=[]}isFrameDisplayable(){return!0}async initializeEncoder(e){throw Error("H.265 encoding is not supported. Use H.264 encoder instead.")}isEncoderReady(){return!1}async encodeFrame(e,t,r){throw Error("H.265 encoding is not supported.")}async flushEncoder(){throw Error("H.265 encoding is not supported.")}getEncodedFrames(){return[]}clearEncodedFrames(){}getCodecPrivateData(){return null}close(){if(this.decoder&&!this.isDecoderClosed)try{this.decoder.close()}catch{}this.decoder=null,this.isDecoderClosed=!0}},Ze=class{constructor(e){y(this,"frameDecoder",null);y(this,"batchDecoder",null);y(this,"config");y(this,"decodeQueue",Promise.resolve());this.config=e}getMatroskaId(e){switch(this.config.codecType){case"vp8":return"vp8";case"vp9":return"vp9";case"h264High":case"h264Main":return"avc1.42001e";case"h265":return"hev1.1.2.L93.B0"}return e}createMuxerDecoder(){switch(this.config.codecType){case"vp8":return new gi(this.config.width,this.config.height);case"vp9":return new vi(this.config.width,this.config.height);case"h264High":case"h264Main":return new wi(this.config.codecPrivate,this.config.width,this.config.height);case"h265":return new bi(this.config.codecPrivate,this.config.webCodecsCodec,this.config.width,this.config.height);default:throw Error(`Unsupported codec for batch decoding: ${this.config.matroskaId} (type: ${this.config.codecType})`)}}async initializeFrameDecoder(){if(this.frameDecoder)return;const e=this.config.webCodecsCodec||this.getMatroskaId(this.config.matroskaId);this.frameDecoder=new pi({codec:e,width:this.config.width,height:this.config.height,description:this.config.codecPrivate,requiresKeyframeAfterConfigure:this.config.requiresKeyframeAfterConfigure??!1,codecType:this.config.codecType}),await this.frameDecoder.initialize()}async decodeFrame(e,t,r){return this.frameDecoder||await this.initializeFrameDecoder(),this.frameDecoder.decodeFrame(e,t,r)}async decodeVideoFrames(e){if(e.length===0)return[];const t=this.decodeQueue;let r;this.decodeQueue=new Promise(i=>{r=i});try{return await t,await this.performDecode(e)}finally{r()}}async performDecode(e){try{let t=1/0;for(const n of e)t>n.timestamp&&(t=n.timestamp);const r=0>t?Math.abs(t):0;if(!this.batchDecoder||!this.batchDecoder.isUsable()){if(this.batchDecoder)try{this.batchDecoder.close()}catch{}this.batchDecoder=this.createMuxerDecoder(),await this.batchDecoder.initialize()}const i=this.batchDecoder,s=[];let a=0;for(let n=0;e.length>n;n++)if(e[n].isKeyFrame){a=n;break}for(let n=a;e.length>n;n++){const d=e[n];try{if(!d.data||d.data.byteLength===0)continue;const l=d.timestamp+r;await i.decodeFrame(d.data,l,d.isKeyFrame,d.isDisplayable!==!1)}catch{}}try{await i.flush()}catch(n){p.emit("Failed to flush decoder: "+(n instanceof Error?n.message:n+""),"error")}const o=i.getDecodedFrames();i.clearFrames();for(const n of o){if(n.isDisplayable===!1){n.bitmap.close();continue}const d=e.find(l=>1>Math.abs(l.timestamp+r-n.timestamp));s.push({bitmap:n.bitmap,timestamp:(d==null?void 0:d.timestamp)??n.timestamp,trackNumber:(d==null?void 0:d.trackNumber)??0,isKeyFrame:d==null?void 0:d.isKeyFrame,originalFrameIndex:d==null?void 0:d.originalFrameIndex})}return s.sort((n,d)=>n.timestamp-d.timestamp),s}catch(t){throw p.emit("Batch decoding failed: "+(t instanceof Error?t.message:t+""),"error"),t}}isFrameDisplayable(e){return!this.batchDecoder||!this.batchDecoder.isFrameDisplayable||this.batchDecoder.isFrameDisplayable(e)}closeBatchDecoder(){if(this.batchDecoder)try{this.batchDecoder.close()}catch{}this.batchDecoder=null}async close(){if(this.frameDecoder)try{this.frameDecoder.close()}catch{}if(this.frameDecoder=null,this.batchDecoder)try{this.batchDecoder.close()}catch{}this.batchDecoder=null}},ut=class{constructor(e){y(this,"config");y(this,"decoder",null);y(this,"currentIndex",0);y(this,"lastKeyframePosition",0);y(this,"frameCache",new Map);y(this,"allFrames",[]);y(this,"keyframePositions",[]);y(this,"decodePromises",new Map);y(this,"isInitialized",!1);this.config=e}async initialize(){if(this.isInitialized)return;p.emit("FrameDecoderManager: Initializing decoder and loading frame index","debug"),this.allFrames=await this.config.demuxer.getVideoFrames({maxFrames:1e5,startTimestamp:0}),this.keyframePositions=this.allFrames.filter(i=>i.isKeyFrame).map(i=>i.timestamp).sort((i,s)=>i-s),p.emit(`FrameDecoderManager: Loaded ${this.allFrames.length} frames, ${this.keyframePositions.length} keyframes`,"debug");const e=he(this.config.videoCodec,this.config.videoCodecPrivate);this.decoder=new VideoDecoder({output:i=>this.handleDecodedFrame(i),error:i=>this.handleDecoderError(i)});const t={codec:e,codedWidth:this.config.width,codedHeight:this.config.height,optimizeForLatency:!0};this.config.videoCodecPrivate&&(t.description=this.config.videoCodecPrivate),this.decoder.configure(t);const r=this.keyframePositions[0]||0;this.currentIndex=this.allFrames.findIndex(i=>i.timestamp===r),this.currentIndex===-1&&(this.currentIndex=0),this.lastKeyframePosition=r,this.isInitialized=!0,p.emit("FrameDecoderManager: Initialization complete","debug")}async seekToTimestamp(e){if(!this.isInitialized||!this.decoder)throw Error("FrameDecoderManager not initialized");const t=this.getCurrentTimestamp();if(t>e)await this.seekFromBeginning(e);else if(e>t)await this.seekForward(e);else for(let r=0;this.allFrames.length>r;r++)if(this.allFrames[r].timestamp>=e){this.currentIndex=r;break}}getCurrentFrame(){const e=this.getCurrentTimestamp();return this.frameCache.get(e)||null}getCurrentRawFrame(){return 0>this.currentIndex||this.currentIndex>=this.allFrames.length?null:this.allFrames[this.currentIndex]}async moveNext(){if(!this.isInitialized||!this.decoder)throw Error("FrameDecoderManager not initialized");if(0>this.currentIndex||this.currentIndex>=this.allFrames.length-1)return!1;this.currentIndex++;const e=this.allFrames[this.currentIndex];return e.isKeyFrame&&e.timestamp!==this.lastKeyframePosition&&(this.clearCache(),this.lastKeyframePosition=e.timestamp),!0}getCurrentTimestamp(){return 0>this.currentIndex||this.currentIndex>=this.allFrames.length?0:this.allFrames[this.currentIndex].timestamp}getVideoSourceName(){return this.config.videoSourceName}getVideoSourceSize(){return this.config.videoSourceSize}isForVideoSource(e,t){return this.config.videoSourceName===e&&this.config.videoSourceSize===t}getKeyframeTimestampBefore(e){if(this.keyframePositions.length===0)return 0;let t=this.keyframePositions[0];for(const r of this.keyframePositions){if(r>e)break;t=r}return t}async close(){this.clearCache(),this.decoder&&this.decoder.state!=="closed"&&this.decoder.close(),this.decoder=null,this.allFrames=[],this.keyframePositions=[],this.currentIndex=0,this.isInitialized=!1,p.emit("FrameDecoderManager: Closed","debug")}async seekFromBeginning(e){const t=this.findPriorKeyframeIndex(e),r=this.keyframePositions[t];this.decoder.reset(),this.clearCache(),this.lastKeyframePosition=r,this.currentIndex=0;const i={codec:he(this.config.videoCodec,this.config.videoCodecPrivate),codedWidth:this.config.width,codedHeight:this.config.height,optimizeForLatency:!0};this.config.videoCodecPrivate&&(i.description=this.config.videoCodecPrivate),this.decoder.configure(i);const s=this.allFrames.findIndex(a=>a.timestamp===r&&a.isKeyFrame);this.currentIndex=s!==-1?s:0,e>r&&await this.seekForward(e)}async seekForward(e){if(p.emit(`FrameDecoderManager: Forward seek from ${this.getCurrentTimestamp().toFixed(2)}ms to ${e.toFixed(2)}ms`,"debug"),this.keyframePositions.includes(e)){const r=this.allFrames.findIndex(i=>i.isKeyFrame&&i.timestamp===e);if(r!==-1)return this.currentIndex=r,void(this.lastKeyframePosition=e)}const t=this.allFrames.findIndex(r=>r.timestamp>=e);this.currentIndex=t!==-1?t:this.allFrames.length-1}async decodeFrame(e){return new Promise((t,r)=>{this.decodePromises.set(Math.round(e.timestamp),{resolve:s=>{this.frameCache.set(e.timestamp,s),t()},reject:r});const i=new EncodedVideoChunk({type:e.isKeyFrame?"key":"delta",timestamp:1e3*e.timestamp,data:e.data});this.decoder.decode(i)})}handleDecodedFrame(e){const t=Math.round(e.timestamp/1e3);createImageBitmap(e).then(r=>{const i=this.decodePromises.get(t);i&&(i.resolve(r),this.decodePromises.delete(t)),e.close()}).catch(r=>{p.emit(`FrameDecoderManager: Failed to create bitmap for frame at ${t}ms`,"error");const i=this.decodePromises.get(t);i&&(i.reject(r),this.decodePromises.delete(t)),e.close()})}handleDecoderError(e){p.emit("FrameDecoderManager: Decoder error: "+e.message,"error");for(const t of this.decodePromises.values())t.reject(e);this.decodePromises.clear()}findPriorKeyframeIndex(e){let t=0;for(let r=0;this.keyframePositions.length>r&&e>=this.keyframePositions[r];r++)t=r;return t}clearCache(){for(const e of this.frameCache.values())try{e.close()}catch{}this.frameCache.clear()}},yi=class{constructor(e,t,r){y(this,"encodedDecoderConfig",null);y(this,"sourceCodecPrivate",null);y(this,"firstKeyFrameData",null);this.sourceCodecPrivate=e}setEncoderDecoderConfig(e){this.encodedDecoderConfig=e instanceof ArrayBuffer||e instanceof SharedArrayBuffer?new Uint8Array(e):new Uint8Array(e.buffer,e.byteOffset,e.byteLength)}setFirstKeyFrame(e){this.firstKeyFrameData||(this.firstKeyFrameData=new Uint8Array(e))}buildAvcCBox(){const e=this.encodedDecoderConfig&&this.encodedDecoderConfig.length>0;if(e)return new Uint8Array(this.encodedDecoderConfig);const t=this.sourceCodecPrivate&&this.sourceCodecPrivate.length>0;if(t)return new Uint8Array(this.sourceCodecPrivate);if(t)return new Uint8Array(this.sourceCodecPrivate);if(e)return new Uint8Array(this.encodedDecoderConfig);if(!this.firstKeyFrameData)return null;const r=(a=>{const o=[];let n=!1,d=0;if(a.length>=4){const c=a[0]<<24|a[1]<<16|a[2]<<8|a[3];c>0&&a.length>c&&(n=!0)}if(n){for(;a.length>d+4;){const c=a[d]<<24|a[d+1]<<16|a[d+2]<<8|a[d+3];if(d+=4,c===0||d+c>a.length)break;const h=a.slice(d,d+c);o.push({data:h,type:31&h[0]}),d+=c}if(o.length>0)return o}let l=0;for(;a.length>l;){let c=0;if(l+3>a.length||a[l]!==0||a[l+1]!==0||a[l+2]!==1?l+4>a.length||a[l]!==0||a[l+1]!==0||a[l+2]!==0||a[l+3]!==1||(c=4):c=3,c===0){l++;continue}let h=l+c;for(;a.length>h+2&&!(a[h]===0&&a[h+1]===0&&a[h+2]===1||a.length>h+3&&a[h]===0&&a[h+1]===0&&a[h+2]===0&&a[h+3]===1);)h++;if(h===l+c){l=h;continue}const m=a.slice(l+c,h);o.push({data:m,type:31&m[0]}),l=h}return o})(this.firstKeyFrameData),i=r.filter(a=>a.type===7),s=r.filter(a=>a.type===8);return i.length===0&&this.sourceCodecPrivate&&this.sourceCodecPrivate.length>4&&this.extractSPSPPSFromSource(i,s),i.length===0&&this.constructMinimalSPSPPS(i,s),i.length===0?(p.emit("Cannot build H.264 codec configuration: missing required parameters","error"),null):this.assembleAvcCBox(i,s)}extractSPSPPSFromSource(e,t){if(this.sourceCodecPrivate&&this.sourceCodecPrivate.length>=7)try{const r=31&this.sourceCodecPrivate[5];let i=6;if(r>0)for(let s=0;r>s&&this.sourceCodecPrivate.length>=i+2;s++){const a=this.sourceCodecPrivate[i]<<8|this.sourceCodecPrivate[i+1];i+=2,i+a>this.sourceCodecPrivate.length||(e.push({data:new Uint8Array(this.sourceCodecPrivate.slice(i,i+a)),type:7}),i+=a)}if(this.sourceCodecPrivate.length>i){const s=this.sourceCodecPrivate[i];i++;for(let a=0;s>a&&this.sourceCodecPrivate.length>=i+2;a++){const o=this.sourceCodecPrivate[i]<<8|this.sourceCodecPrivate[i+1];i+=2,i+o>this.sourceCodecPrivate.length||(t.push({data:new Uint8Array(this.sourceCodecPrivate.slice(i,i+o)),type:8}),i+=o)}}}catch(r){const i=Ee(r);p.emit("Failed to extract codec parameters: "+i,"warn")}}constructMinimalSPSPPS(e,t){p.emit("Constructing minimal H.264 codec parameters","warn");const r=new Uint8Array([103,100,0,40,255,225,0,0,119,248,15]),i=new Uint8Array([104,239,60,128]);e.push({data:r.slice(1),type:7}),t.push({data:i.slice(1),type:8})}assembleAvcCBox(e,t){const r=[];r.push(new Uint8Array([1]));const i=e[0].data;r.push(new Uint8Array([i.length>1?i[1]:127&i[0]])),r.push(new Uint8Array([i.length>2?i[2]:0])),r.push(new Uint8Array([i.length>3?i[3]:40])),r.push(new Uint8Array([3])),r.push(new Uint8Array([224|e.length]));for(const n of e)r.push(new Uint8Array([n.data.length>>8&255,255&n.data.length])),r.push(n.data);r.push(new Uint8Array([t.length]));for(const n of t)r.push(new Uint8Array([n.data.length>>8&255,255&n.data.length])),r.push(n.data);const s=r.reduce((n,d)=>n+d.length,0),a=new Uint8Array(s);let o=0;for(const n of r)a.set(n,o),o+=n.length;return a}},Mi=class{constructor(e){y(this,"encoder",null);y(this,"config");y(this,"encodedFrames",[]);y(this,"currentFrameDuration",0);y(this,"h264Helper",null);y(this,"hasLoggedScaling",!1);y(this,"scalingCanvas",null);y(this,"scalingCtx",null);this.config=e,e.codec.toLowerCase().startsWith("avc1")&&(this.h264Helper=new yi(e.sourceCodecPrivate||null,e.width,e.height))}async initialize(){if(this.encoder)return;const e=this.config.codec.toLowerCase().startsWith("avc1"),t=this.config.quality||"quality",r=this.config.bitrate||5e6,i=e?[...new Set([this.config.codec.toLowerCase(),...kt])]:[this.config.codec];let s,a=null,o=null;const n=[{label:"strict",hardwareAcceleration:"prefer-hardware",includeLatencyMode:!0,includeBitrateMode:!0},{label:"no-hw-pref",hardwareAcceleration:"no-preference",includeLatencyMode:!0,includeBitrateMode:!0},{label:"no-hw-pref+default-bitrate-mode",hardwareAcceleration:"no-preference",includeLatencyMode:!0,includeBitrateMode:!1},{label:"no-hw-pref+default-latency+default-bitrate-mode",hardwareAcceleration:"no-preference",includeLatencyMode:!1,includeBitrateMode:!1}],d=async(l,c)=>{const h={codec:l,width:this.config.width,height:this.config.height,framerate:this.config.frameRate||30,bitrate:r,hardwareAcceleration:c.hardwareAcceleration,...c.includeLatencyMode&&{latencyMode:t},...c.includeBitrateMode&&{bitrateMode:"variable"},...e&&{avc:{format:"avc"}}};try{const m=await VideoEncoder.isConfigSupported(h);if(m.supported)return{config:h,supported:m.config};p.emit(`Encoder rejected ${l} (${c.label}) at ${this.config.width}x${this.config.height}@${this.config.frameRate||30}fps`,"debug")}catch(m){p.emit(`Encoder threw on ${l} (${c.label}): `+(m instanceof Error?m.message:m+""),"debug")}return null};e:{const l=i[0];for(const c of n){const h=await d(l,c);if(h){a=l,s=h.supported,o=h.config,c.label!=="strict"&&p.emit(`Encoder accepted ${l} via pass=${c.label} (requested ${this.config.codec})`,"debug");break e}}for(const c of n)for(let h=1;i.length>h;h++){const m=i[h],u=await d(m,c);if(u){a=m,s=u.supported,o=u.config,p.emit(`Encoder accepted ${m} via pass=${c.label} (requested ${this.config.codec})`,"debug");break e}}}if(!a||!o)throw p.emit(`No H.264/codec variant accepted for ${this.config.width}x${this.config.height}@${this.config.frameRate||30}fps bitrate=${r}. Tried: `+i.join(", "),"debug"),Error(`Codec ${this.config.codec} is not supported by this browser`);this.config.codec=a,p.emit(`FrameEncoder config: codec=${a}, bitrate=${r} bps (${(r/1e6).toFixed(1)} Mbps), quality=${t}, size=${this.config.width}x${this.config.height}`,"debug"),p.emit(`WebCodecs support check: requested bitrate=${r}, supported config: ${JSON.stringify(s||{})}`,"debug"),this.encoder=new VideoEncoder({output:this.handleEncodedFrame.bind(this),error(l){p.emit("VideoEncoder error: "+l.message,"error")}}),this.encoder.configure(o)}async encodeFrame(e,t,r,i=!1){for(this.encoder||await this.initialize();this.encoder.state!=="configured";)await new Promise(o=>setTimeout(o,10));for(this.encodedFrames=[],this.currentFrameDuration=r;this.encoder.encodeQueueSize>5;)await new Promise(o=>setTimeout(o,10));let s=e;if(e.width!==this.config.width||e.height!==this.config.height){if(this.hasLoggedScaling||(p.emit(`Encoder scaling: ${e.width}x${e.height} → ${this.config.width}x${this.config.height}`,"debug"),this.hasLoggedScaling=!0),!this.scalingCanvas&&(this.scalingCanvas=new OffscreenCanvas(this.config.width,this.config.height),this.scalingCtx=this.scalingCanvas.getContext("2d",{willReadFrequently:!0}),!this.scalingCtx))throw Error(`Failed to get canvas context for scaling ${e.width}x${e.height} → ${this.config.width}x${this.config.height}`);this.scalingCtx&&this.scalingCanvas&&(this.scalingCtx.clearRect(0,0,this.config.width,this.config.height),this.scalingCtx.drawImage(e,0,0,this.config.width,this.config.height),s=await createImageBitmap(this.scalingCanvas))}const a=new VideoFrame(s,{timestamp:t,duration:r,displayWidth:this.config.width,displayHeight:this.config.height});return this.encoder.encode(a,{keyFrame:i}),a.close(),s!==e&&s.close(),new Promise((o,n)=>{const d=setTimeout(()=>{p.emit(`Frame encoding timeout at ${t}ms (keyframe=${i})`,"error"),n(Error("Frame encoding timeout for timestamp "+t))},3e4),l=()=>{this.encodedFrames.length>0?(clearTimeout(d),o(this.encodedFrames[0])):setTimeout(l,1)};setTimeout(l,1)})}handleEncodedFrame(e,t){var i;const r=new Uint8Array(e.byteLength);e.copyTo(r),this.h264Helper&&((i=t==null?void 0:t.decoderConfig)!=null&&i.description)&&this.h264Helper.setEncoderDecoderConfig(t.decoderConfig.description),this.h264Helper&&e.type==="key"&&this.h264Helper.setFirstKeyFrame(r),this.encodedFrames.push({data:r,timestamp:e.timestamp,isKeyFrame:e.type==="key",duration:this.currentFrameDuration})}async close(){this.encoder&&(await this.encoder.flush(),this.encoder.close(),this.encoder=null)}async resetForCleanGop(){this.encoder&&this.encoder.state==="configured"&&(await this.encoder.flush(),this.encoder.reset(),this.encoder=null,await this.initialize())}buildAvcCBox(){return this.h264Helper?this.h264Helper.buildAvcCBox():null}},Ci={diamond:[[.5,0],[1,.5],[.5,1],[0,.5]],triangle:[[.5,0],[1,1],[0,1]],star:[[.5,0],[.61,.35],[.98,.35],[.68,.57],[.79,.91],[.5,.7],[.21,.91],[.32,.57],[.02,.35],[.39,.35]],hexagon:[[.25,0],[.75,0],[1,.5],[.75,1],[.25,1],[0,.5]],pentagon:[[.5,0],[1,.38],[.82,1],[.18,1],[0,.38]],cross:[[.33,0],[.66,0],[.66,.33],[1,.33],[1,.66],[.66,.66],[.66,1],[.33,1],[.33,.66],[0,.66],[0,.33],[.33,.33]],arrow:[[0,.25],[.55,.25],[.55,0],[1,.5],[.55,1],[.55,.75],[0,.75]]},ke={opacity:.5,paddingRight:8,paddingBottom:3,heightFraction:.055},Ke=null,ft=!1,Ge="Created with an unlicensed version of Videolab",De=null,pt=0,gt=0,ge=null,Oe=class{constructor(){y(this,"hadOverlaysOnPreviousFrame",!1)}getCompositionState(e){const t=!this.hadOverlaysOnPreviousFrame&&e,r=this.hadOverlaysOnPreviousFrame&&!e;return this.hadOverlaysOnPreviousFrame=e,{hadOverlaysOnPreviousFrame:this.hadOverlaysOnPreviousFrame,isEnteringComposite:t,isLeavingComposite:r}}convertToCompositedImages(e){return e.map(t=>({...t,widthPx:Math.round(t.overlayWidth??t.width),heightPx:Math.round(t.overlayHeight??t.height),xPx:Math.round(t.x??0),yPx:Math.round(t.y??0)}))}shouldForceKeyframe(e,t,r,i=!1){return e||t||r||i}reset(){this.hadOverlaysOnPreviousFrame=!1}},vt=class{constructor(e){y(this,"config");y(this,"decodedBitmapCache",new Map);this.config=e}async processFrames(e){var s;const t=[],r=new Map,i=this.buildGOPWindows(e);p.emit(`Built ${i.length} GOP windows`,"debug");for(let a=0;i.length>a;a++){if((s=this.config.abortSignal)!=null&&s.aborted)throw new DOMException("Export cancelled","AbortError");const o=i[a];try{const n=await this.config.decoderService.decodeVideoFrames(o);for(const l of n)this.decodedBitmapCache.set(l.timestamp,l.bitmap);this.config.h264Handler.setBitmapCache(this.decodedBitmapCache);const d=[...o].sort((l,c)=>l.timestamp-c.timestamp);for(let l=0;d.length>l;l++){const c=d[l],h=c.timestamp-this.config.timestampOffset,m=c.trackNumber||1,u=r.get(m)??-1/0;if(0>h||!ei(c))continue;const f=h>=0&&u===-1/0||u!==-1/0&&h-u>=2e3||l===d.length-1&&a===i.length-1;f&&h>=0&&r.set(m,h);const g=await this.config.processFrameFn(c,f);if(t.push({data:g.data,timestamp:h,isKeyFrame:f,duration:g.duration,compositionOffset:0,trackNumber:c.trackNumber}),this.config.progressCallback){const E=Math.floor(t.length/e.length*100),T=Math.floor((t.length-1)/e.length*100);if(Math.floor(E/10)!==Math.floor(T/10)){const b=Date.now(),x=b-this.config.processingStartTimeMs;this.config.progressCallback({percentage:E,frameProcessed:t.length,totalFrames:e.length,elapsedTimeMs:x,estimatedTimeRemainingMs:Math.round((e.length-t.length)*(t.length>0?x/t.length:0)),startTimeMs:this.config.processingStartTimeMs,currentTimeMs:b})}}}this.clearBitmapCache(),this.config.h264Handler.clearBitmapCache()}catch(n){throw this.clearBitmapCache(),this.config.h264Handler.clearBitmapCache(),n}}return t}buildGOPWindows(e){const t=[];let r=[];for(const i of e)i.isKeyFrame&&r.length>0&&(t.push(r),r=[]),r.push(i);return r.length>0&&t.push(r),t}clearBitmapCache(){for(const e of this.decodedBitmapCache.values())try{e.close()}catch{}this.decodedBitmapCache.clear()}close(){this.clearBitmapCache(),this.config.h264Handler.clearBitmapCache()}},wt=class{constructor(e){y(this,"config");y(this,"decodedBitmapCache",new Map);this.config=e}async processFrames(e){return this.config.isReversed?this.processFramesReversed(e):this.processFramesForward(e)}async processFramesForward(e){var n;const t=[],r=new Map,i=this.splitIntoKeyframeChunks(e,1e3);p.emit(`[H265Processor] Processing ${e.length} frames in ${i.length} chunk(s)`,"debug");const s=[...e].sort((d,l)=>d.timestamp-l.timestamp);for(let d=0;s.length-1>d;d++){const l=s[d+1].timestamp-s[d].timestamp;l>0&&(s[d]={...s[d],duration:l})}s.length>1&&(s[s.length-1]={...s[s.length-1],duration:s[s.length-2].duration});const a=new Map;for(const d of s)d.duration&&a.set(d.timestamp,d.duration);let o=0;for(let d=0;i.length>d;d++){if((n=this.config.abortSignal)!=null&&n.aborted)throw new DOMException("Export cancelled","AbortError");const l=i[d],c=await this.config.decoderService.decodeVideoFrames(l);this.config.decoderService.closeBatchDecoder(),p.emit(`[H265Processor] Chunk ${d+1}/${i.length}: decoded ${c.length} of ${l.length} frames`,"debug");const h=[...l].sort((m,u)=>m.timestamp-u.timestamp);this.clearBitmapCache();for(let m=0;Math.min(c.length,h.length)>m;m++)this.decodedBitmapCache.set(h[m].timestamp,c[m].bitmap);this.config.h265Handler.setBitmapCache(this.decodedBitmapCache);for(let m=0;h.length>m;m++){const u=a.get(h[m].timestamp);u&&(h[m]={...h[m],duration:u})}for(let m=0;h.length>m;m++){const u=h[m],f=u.timestamp-this.config.timestampOffset;if(0>f||!ct(u))continue;const g=u.trackNumber||1,E=r.get(g)??-1/0,T=E===-1/0||E!==-1/0&&f-E>=2e3||d===i.length-1&&m===h.length-1;T&&f>=0&&r.set(g,f);const b=await this.config.processFrameFn(u,T);if(t.push({data:b.data,timestamp:f,isKeyFrame:T,duration:b.duration,compositionOffset:0,trackNumber:u.trackNumber}),o++,this.config.progressCallback){const x=Math.floor(o/e.length*100),w=Math.floor((o-1)/e.length*100);if(Math.floor(x/10)!==Math.floor(w/10)){const v=Date.now(),C=v-this.config.processingStartTimeMs;this.config.progressCallback({percentage:x,frameProcessed:o,totalFrames:e.length,elapsedTimeMs:C,estimatedTimeRemainingMs:Math.round((e.length-o)*(o>0?C/o:0)),startTimeMs:this.config.processingStartTimeMs,currentTimeMs:v})}}}this.clearBitmapCache(),this.config.h265Handler.clearBitmapCache()}return t}async processFramesReversed(e){var d,l;const t=this.splitIntoKeyframeChunks(e,1e3);p.emit(`[H265Processor] Reverse processing ${e.length} frames in ${t.length} chunk(s)`,"debug");const r=[...e].sort((c,h)=>c.timestamp-h.timestamp);for(let c=0;r.length-1>c;c++){const h=r[c+1].timestamp-r[c].timestamp;h>0&&(r[c]={...r[c],duration:h})}r.length>1&&(r[r.length-1]={...r[r.length-1],duration:r[r.length-2].duration});const i=new Map;for(const c of r)c.duration&&i.set(c.timestamp,c.duration);const s=[];let a=0;for(let c=0;t.length>c;c++){if((d=this.config.abortSignal)!=null&&d.aborted)throw new DOMException("Export cancelled","AbortError");const h=t[c],m=await this.config.decoderService.decodeVideoFrames(h);this.config.decoderService.closeBatchDecoder(),p.emit(`[H265Processor] Reverse chunk ${c+1}/${t.length}: decoded ${m.length} of ${h.length} frames`,"debug");const u=[...h].sort((x,w)=>x.timestamp-w.timestamp),f=[];for(let x=0;Math.min(m.length,u.length)>x;x++){const w=u[x];if(!ct(w)){m[x].bitmap.close();continue}const v=i.get(w.timestamp)??w.duration??33;f.push({bitmap:m[x].bitmap,duration:v})}for(let x=u.length;m.length>x;x++)m[x].bitmap.close();const g=[...f].reverse(),E=[];let T=0,b=-1/0;for(let x=0;g.length>x;x++){if((l=this.config.abortSignal)!=null&&l.aborted){for(let A=x;g.length>A;A++)g[A].bitmap.close();throw new DOMException("Export cancelled","AbortError")}const{bitmap:w,duration:v}=g[x],C=x===0||T-b>=2e3;C&&(b=T);const P=await this.config.encoder.encodeFrame(w,T,v,C);if(w.close(),E.push({data:P.data,timestamp:T,isKeyFrame:C,duration:P.duration,compositionOffset:0,trackNumber:1}),T+=v,a++,this.config.progressCallback){const A=Math.floor(a/e.length*100),S=Math.floor((a-1)/e.length*100);if(Math.floor(A/10)!==Math.floor(S/10)){const M=Date.now(),$=M-this.config.processingStartTimeMs;this.config.progressCallback({percentage:A,frameProcessed:a,totalFrames:e.length,elapsedTimeMs:$,estimatedTimeRemainingMs:Math.round((e.length-a)*(a>0?$/a:0)),startTimeMs:this.config.processingStartTimeMs,currentTimeMs:M})}}}s.push(E)}s.reverse();const o=[];let n=0;for(const c of s){for(const h of c)o.push({...h,timestamp:n+h.timestamp});if(c.length>0){const h=c[c.length-1];n+=h.timestamp+h.duration}}return p.emit(`[H265Processor] Reverse complete: ${o.length} frames encoded`,"debug"),o}splitIntoKeyframeChunks(e,t){if(t>=e.length)return[e];const r=[];for(let a=0;e.length>a;a++)e[a].isKeyFrame&&r.push(a);if(1>=r.length)return[e];const i=[];let s=0;for(let a=1;r.length>a;a++)t>r[a]-s||(i.push(e.slice(s,r[a])),s=r[a]);return e.length>s&&i.push(e.slice(s)),i}clearBitmapCache(){for(const e of this.decodedBitmapCache.values())try{e.close()}catch{}this.decodedBitmapCache.clear()}close(){this.clearBitmapCache(),this.config.h265Handler.clearBitmapCache()}},bt=class{constructor(e){y(this,"config");y(this,"decodedBitmapCache",new Map);this.config=e}async processFrames(e){var s;const t=[],r=new Map,i=this.buildGOPWindows(e);for(let a=0;i.length>a;a++){if((s=this.config.abortSignal)!=null&&s.aborted)throw new DOMException("Export cancelled","AbortError");const o=i[a],n=new Set;for(const l of o)this.config.getOverlappingImages(l.timestamp).length>0&&n.add(l.timestamp),r.get(l.trackNumber||1);const d=await this.config.decoderService.decodeVideoFrames(o);for(const l of d)this.decodedBitmapCache.set(l.timestamp,l.bitmap);this.config.vp8vp9Handler.setBitmapCache(this.decodedBitmapCache);for(const l of o){const c=l.timestamp-this.config.timestampOffset;if(0>c&&l.isKeyFrame)continue;const h=l.trackNumber||1,m=r.get(h)??-1/0,u=c>=0&&m===-1/0||m!==-1/0&&c-m>=2e3;u&&c>=0&&r.set(h,c);const f=await this.config.processFrameFn(l,u);if(t.push({...f,timestamp:c,isKeyFrame:u,compositionOffset:0,trackNumber:l.trackNumber}),this.config.progressCallback){const g=Math.floor(t.length/e.length*100),E=Math.floor((t.length-1)/e.length*100);if(Math.floor(g/10)!==Math.floor(E/10)){const T=Date.now(),b=T-this.config.processingStartTimeMs;this.config.progressCallback({percentage:g,frameProcessed:t.length,totalFrames:e.length,elapsedTimeMs:b,estimatedTimeRemainingMs:Math.round((e.length-t.length)*(t.length>0?b/t.length:0)),startTimeMs:this.config.processingStartTimeMs,currentTimeMs:T})}}}this.clearBitmapCache(),this.config.vp8vp9Handler.clearBitmapCache()}return t}buildGOPWindows(e){const t=[];let r=[];for(const i of e)i.isKeyFrame&&r.length>0&&(t.push(r),r=[]),r.push(i);return r.length>0&&t.push(r),t}clearBitmapCache(){for(const e of this.decodedBitmapCache.values())e.close();this.decodedBitmapCache.clear()}close(){this.clearBitmapCache(),this.config.vp8vp9Handler.clearBitmapCache()}},yt=class{constructor(e){y(this,"tiledImages");y(this,"bitmapCache",new Map);y(this,"compositionService");this.tiledImages=e,this.compositionService=new Oe}detectBoundary(e,t){let r=!1;if(!t&&this.tiledImages.length>0)for(const i of this.tiledImages){const s=i.startTimeMs+i.durationMs;if(e.timestamp>=s&&s+33.33>e.timestamp){r=!0;break}}return{isEnteringComposite:!1,isLeavingComposite:r}}hasCachedBitmap(e){return Array.from(this.bitmapCache.keys()).some(t=>1>Math.abs(t-e))}getCachedBitmap(e){for(const[t,r]of this.bitmapCache.entries())if(1>Math.abs(t-e))return this.bitmapCache.delete(t),r}setBitmapCache(e){this.bitmapCache=e}clearBitmapCache(){this.bitmapCache.clear()}shouldSkipNonDisplayableFrame(e,t,r){return!1}shouldPassthroughFrame(e,t,r,i){return{shouldPassthrough:!1,reason:"H.264 always re-encodes all GOPs"}}shouldForceKeyframe(e,t,r,i){return this.compositionService.shouldForceKeyframe(e,t,r,i)}getPassthroughMode(){return!1}clearPassthroughMode(){}resetForNewBatch(){this.clearBitmapCache()}reset(){this.resetForNewBatch()}close(){this.clearBitmapCache()}},Mt=class{constructor(e){y(this,"tiledImages");y(this,"bitmapCache",new Map);y(this,"compositionService");this.tiledImages=e,this.compositionService=new Oe}detectBoundary(e,t){let r=!1;if(!t&&this.tiledImages.length>0)for(const i of this.tiledImages){const s=i.startTimeMs+i.durationMs;if(e.timestamp>=s&&s+33.33>e.timestamp){r=!0;break}}return{isEnteringComposite:!1,isLeavingComposite:r}}hasCachedBitmap(e){return Array.from(this.bitmapCache.keys()).some(t=>1>Math.abs(t-e))}getCachedBitmap(e){for(const[t,r]of this.bitmapCache.entries())if(1>Math.abs(t-e))return this.bitmapCache.delete(t),r}setBitmapCache(e){this.bitmapCache=e}clearBitmapCache(){this.bitmapCache.clear()}shouldSkipNonDisplayableFrame(e,t,r){return!1}shouldPassthroughFrame(e,t,r,i){return{shouldPassthrough:!1,reason:"H.265 always re-encodes (transcoding to H.264)"}}shouldForceKeyframe(e,t,r,i){return this.compositionService.shouldForceKeyframe(e,t,r,i)}getPassthroughMode(){return!1}clearPassthroughMode(){}resetForNewBatch(){this.clearBitmapCache()}reset(){this.resetForNewBatch()}close(){this.clearBitmapCache()}},Ct=class{constructor(){y(this,"compositionService");y(this,"mustReencodeUntilKeyframe",!1);y(this,"isInPassthroughMode",!1);y(this,"bitmapCache",new Map);this.compositionService=new Oe}detectBoundary(e,t){const r=this.compositionService.getCompositionState(t);return{isEnteringComposite:r.isEnteringComposite,isLeavingComposite:r.isLeavingComposite}}hasCachedBitmap(e){return Array.from(this.bitmapCache.keys()).some(t=>1>Math.abs(t-e))}getCachedBitmap(e){for(const[t,r]of this.bitmapCache.entries())if(1>Math.abs(t-e))return this.bitmapCache.delete(t),r}setBitmapCache(e){this.bitmapCache=e}clearBitmapCache(){this.bitmapCache.clear()}shouldPassthroughFrame(e,t,r,i){return e?{shouldPassthrough:!1,reason:"has overlays"}:t?(this.mustReencodeUntilKeyframe=!0,{shouldPassthrough:!1,reason:"leaving composite"}):r?{shouldPassthrough:!1,reason:"keyframe forced"}:this.mustReencodeUntilKeyframe?i?(this.mustReencodeUntilKeyframe=!1,this.isInPassthroughMode=!0,{shouldPassthrough:!0,reason:"source keyframe after re-encode chain"}):{shouldPassthrough:!1,reason:"awaiting source keyframe"}:(this.isInPassthroughMode=!0,{shouldPassthrough:!0,reason:"no overlays, no keyframe needed"})}shouldSkipNonDisplayableFrame(e,t,r){return e.isDisplayable===!1&&!(t||r)}shouldForceKeyframe(e,t,r,i){return this.compositionService.shouldForceKeyframe(e,t,r,i||this.mustReencodeUntilKeyframe)}getPassthroughMode(){return this.isInPassthroughMode}clearPassthroughMode(){this.isInPassthroughMode=!1}resetForNewBatch(){this.mustReencodeUntilKeyframe=!1,this.isInPassthroughMode=!1}reset(){this.resetForNewBatch(),this.clearBitmapCache()}close(){this.clearBitmapCache()}},St=class{constructor(e){y(this,"decoderService",null);y(this,"encoder",null);y(this,"config");y(this,"tiledImages",[]);y(this,"mediaItems",[]);y(this,"transitionItems",[]);y(this,"activeImageIndex",0);y(this,"compositionService",new Oe);y(this,"webCodecsCodec");y(this,"encoderCodec","");y(this,"isTranscoding",!1);y(this,"progressCallback");y(this,"processingStartTimeMs",0);y(this,"h264Processor",null);y(this,"h265Processor",null);y(this,"vp8vp9Processor",null);y(this,"codecHandler",null);y(this,"timestampOffset",0);y(this,"explicitTranscodeTimestampOffset",null);y(this,"currentSegmentGuid",null);y(this,"currentFilterCss","");y(this,"totalDurationMs",0);y(this,"watermarkEnabled",!0);y(this,"unlicensedWatermark",!1);y(this,"isReversed",!1);y(this,"reversedBitmaps",[]);y(this,"abortSignal",null);y(this,"videoOverlayProvider",null);y(this,"videoOverlayEndTimestamps",[]);this.config=e,this.webCodecsCodec=he(e.videoCodec,e.videoCodecPrivate)}checkAborted(){var e;if((e=this.abortSignal)!=null&&e.aborted)throw new DOMException("Export cancelled","AbortError")}async rotateBitmap(e,t){const r=t===90||t===270,i=r?e.height:e.width,s=r?e.width:e.height,a=new OffscreenCanvas(i,s),o=a.getContext("2d");if(!o)throw Error("Failed to get 2D context for frame rotation");return t===90?(o.translate(i,0),o.rotate(Math.PI/2)):t===180?(o.translate(i,s),o.rotate(Math.PI)):t===270&&(o.translate(0,s),o.rotate(-Math.PI/2)),o.drawImage(e,0,0),createImageBitmap(a)}getDefaultCodecCapabilities(){const e=!!this.config.videoCodecPrivate,t=(this.webCodecsCodec.toLowerCase().startsWith("avc1")||this.webCodecsCodec.toLowerCase().startsWith("h264"))&&!e;return{webCodecsCodec:this.webCodecsCodec,requiresKeyframeAfterConfigure:t}}getEncoderCodec(){return this.encoderCodec}setCurrentSegmentGuid(e){this.currentSegmentGuid=e}setCurrentFilterCss(e){this.currentFilterCss=e}setReversed(e){this.isReversed=e,this.reversedBitmaps=[]}setVideoOverlayProvider(e){this.videoOverlayProvider=e}setVideoOverlayEndTimestamps(e){this.videoOverlayEndTimestamps=[...new Set(e)].sort((t,r)=>t-r)}isFirstFrameAfterVideoOverlayEnd(e,t){if(this.videoOverlayEndTimestamps.length===0)return!1;const r=Math.max(t,50);for(const i of this.videoOverlayEndTimestamps)if(e>=i&&i+r>e)return!0;return!1}async encodeReversedBitmaps(e){if(this.reversedBitmaps.length===0)return[];const t=this.reversedBitmaps.map(a=>({timestamp:a.timestamp,duration:a.duration})),r=this.reversedBitmaps.map(a=>a.bitmap);r.reverse();const i=[];let s=-1/0;for(let a=0;t.length>a;a++){this.checkAborted();const{timestamp:o,duration:n}=t[a],d=r[a],l=o-e,c=a===0||l-s>=2e3;c&&(s=l);const h=await this.encoder.encodeFrame(d,l,n,c);d.close(),i.push(h)}return this.reversedBitmaps=[],i}async finalizeProcessedFrames(e,t){return this.isReversed&&this.reversedBitmaps.length>0?{frames:await this.encodeReversedBitmaps(t),timestampOffset:t}:{frames:e,timestampOffset:t}}setTimestampOffset(e){this.timestampOffset=e}async resetEncoderForCleanGop(){this.encoder&&await this.encoder.resetForCleanGop()}setExplicitTranscodeTimestampOffset(e){this.explicitTranscodeTimestampOffset=e}getAvcCBox(){return this.encoder&&this.encoderCodec.toLowerCase().startsWith("avc1")?this.encoder.buildAvcCBox():null}async initialize(e){var d;let t;if(this.processingStartTimeMs=Date.now(),this.progressCallback=e.onProgress,this.mediaItems=e.mediaItems,this.totalDurationMs=e.videoDuration,this.watermarkEnabled=e.watermarkEnabled??!0,this.unlicensedWatermark=e.unlicensedWatermark??!1,this.config.demuxer)try{const l=await this.config.demuxer.getCodecCapabilities();t={webCodecsCodec:l.webCodecsCodec,requiresKeyframeAfterConfigure:l.requiresKeyframeAfterConfigure??!1},this.webCodecsCodec=t.webCodecsCodec}catch{t=this.getDefaultCodecCapabilities()}else t=this.getDefaultCodecCapabilities();this.tiledImages=await Zt(e.mediaItems,e.videoDuration,e.videoWidth,e.videoHeight,e.getFileForItem),this.transitionItems=[];for(const l of e.mediaItems)if((l.type==="video"||l.type==="title")&&l.items)for(const c of l.items)c.type==="transition"&&this.transitionItems.push(c);await this.loadFrameChildItems(e.mediaItems,e.videoDuration,e.videoWidth,e.videoHeight);const r=(d=this.config.demuxer)==null?void 0:d.codecType;this.codecHandler=$e(r)?new Mt(this.tiledImages):Se(r)?new yt(this.tiledImages):new Ct,this.config.demuxer&&(this.decoderService=new Ze({matroskaId:this.config.videoCodec,webCodecsCodec:this.webCodecsCodec,width:this.config.sourceWidth||this.config.videoWidth,height:this.config.sourceHeight||this.config.videoHeight,codecPrivate:this.config.videoCodecPrivate,requiresKeyframeAfterConfigure:t.requiresKeyframeAfterConfigure,codecType:this.config.demuxer.codecType}));let i=this.webCodecsCodec;this.config.targetCodec&&(i=he(this.config.targetCodec,void 0),p.emit(`Cross-codec transcoding: source=${this.webCodecsCodec}, target=${i}`,"debug"));let s=i;const a=await dt(i,this.config.videoWidth,this.config.videoHeight);if(a)s=a;else if(i.toLowerCase()==="vp9"||i==="vp9"){const l=await dt("vp8",this.config.videoWidth,this.config.videoHeight);if(!l){const c="[FrameProcessor] No VP9 or VP8 variant supported for encoding. This browser may not support VP8/VP9 video encoding.";throw p.emit(c,"error"),Error(c)}s=l}else{if(i.toLowerCase().startsWith("avc1")){const l="[FrameProcessor] No H.264 variant supported for encoding. This browser may not support H.264 video encoding. H.264 frame composition requires native H.264 encoding support.";throw p.emit(l,"error"),Error(l)}s=i}this.isTranscoding=this.webCodecsCodec!==s;const o=this.config.bitrate||5e6,n=this.config.quality||"quality";p.emit(`FrameProcessor creating encoder: bitrate=${o} bps (${(o/1e6).toFixed(1)} Mbps), quality=${n}, codec=${s}`,"debug"),this.encoder=new Mi({codec:s,width:this.config.videoWidth,height:this.config.videoHeight,frameRate:this.config.frameRate||30,bitrate:o,quality:n,needsSnapToKeyFrame:this.config.needsSnapToKeyFrame,sourceCodecPrivate:this.config.videoCodecPrivate}),this.encoderCodec=s,await this.encoder.initialize()}async processFrame(e,t=!1){var u,f,g,E,T;if(this.checkAborted(),!this.decoderService||!this.encoder)throw Error("FrameProcessor not initialized");if(e.isDisplayable===!1){if(!this.codecHandler.shouldSkipNonDisplayableFrame(e,this.isTranscoding,this.hasActiveOverlays()))try{(((u=this.codecHandler)==null?void 0:u.getCachedBitmap(e.timestamp))??await this.decoderService.decodeFrame(e.data,e.timestamp,e.isKeyFrame??!1)).close()}catch{}return{data:new Uint8Array(0),timestamp:e.timestamp,duration:e.duration??0,isKeyFrame:!1}}this.prunExpiredImages(e.timestamp);const r=this.getOverlappingImages(e.timestamp),i=r.length>0,s=this.codecHandler.detectBoundary(e,i),a=s.isEnteringComposite,o=s.isLeavingComposite;!t&&this.isFirstFrameAfterVideoOverlayEnd(e.timestamp,e.duration??33)&&(t=!0);const n=((f=this.codecHandler)==null?void 0:f.hasCachedBitmap(e.timestamp))??!1,d=this.currentFilterCss.length>0,l=this.getSegmentRevealScale(e.timestamp),c=l!==void 0&&1>l;if(!n&&!d&&!c&&this.codecHandler.shouldPassthroughFrame(i,o,t,e.isKeyFrame??!1).shouldPassthrough)return{data:e.data,timestamp:e.timestamp,duration:e.duration??0,isKeyFrame:e.isKeyFrame??!1};if(this.codecHandler.getPassthroughMode()&&this.codecHandler.clearPassthroughMode(),!i&&!d&&!c&&o){const b=(g=this.codecHandler)==null?void 0:g.getCachedBitmap(e.timestamp);if(b)try{const x=e.timestamp-this.timestampOffset,w=await this.encoder.encodeFrame(b,x,e.duration??0,!0);return b.close(),w}catch{b.close()}return{data:e.data,timestamp:e.timestamp,duration:e.duration??0,isKeyFrame:e.isKeyFrame??!1}}if(e.data.byteLength===0)throw Error(`[CRITICAL] Frame at ${e.timestamp}ms has EMPTY data (0 bytes)!`);let h=null;const m=(E=this.codecHandler)==null?void 0:E.getCachedBitmap(e.timestamp);if(m)h=m;else{const b=(T=this.config.demuxer)==null?void 0:T.codecType;if($e(b))return p.emit(`H.265 cache miss at ${e.timestamp}ms - skipping frame (batch decode did not produce bitmap)`,"debug"),{data:new Uint8Array(0),timestamp:e.timestamp,duration:e.duration??0,isKeyFrame:!1};try{h=await this.decoderService.decodeFrame(e.data,e.timestamp,e.isKeyFrame??!1)}catch(x){return p.emit(`Failed to decode frame at ${e.timestamp}ms: ${x instanceof Error?x.message:x+""}`,"error"),{data:new Uint8Array(0),timestamp:e.timestamp,duration:e.duration??0,isKeyFrame:!1}}}if(this.config.sourceRotation&&this.config.sourceRotation!==0&&h){const b=await this.rotateBitmap(h,this.config.sourceRotation);h.close(),h=b}if(this.isReversed&&h){let b=h;if(i||d||c){const x=this.compositionService.convertToCompositedImages(r);b=await Me(h,x,this.config.videoWidth,this.config.videoHeight,d?this.currentFilterCss:void 0,e.timestamp,this.totalDurationMs,this.watermarkEnabled,l,this.unlicensedWatermark),h.close()}return this.videoOverlayProvider&&(b=await this.compositeVideoOverlays(b,e.timestamp)),this.reversedBitmaps.push({bitmap:b,timestamp:e.timestamp,duration:e.duration??0}),{data:new Uint8Array(0),timestamp:e.timestamp,duration:e.duration??0,isKeyFrame:!1}}try{let b=!1;if(this.videoOverlayProvider&&h){const x=h;h=await this.compositeVideoOverlays(h,e.timestamp),h!==x&&(b=!0)}if((i||d||c)&&h){const x=this.compositionService.convertToCompositedImages(r),w=await Me(h,x,this.config.videoWidth,this.config.videoHeight,d&&!b?this.currentFilterCss:void 0,e.timestamp,this.totalDurationMs,this.watermarkEnabled,l,this.unlicensedWatermark);h.close();const v=this.codecHandler.shouldForceKeyframe(e.isKeyFrame??!1,a,o,t),C=e.timestamp-this.timestampOffset,P=await this.encoder.encodeFrame(w,C,e.duration??0,v);return w.close(),P}{const x=this.codecHandler.shouldForceKeyframe(e.isKeyFrame??!1,a,o,t),w=this.watermarkEnabled&&this.totalDurationMs>0&&e.timestamp>=this.totalDurationMs-5e3||this.unlicensedWatermark,v=w?await Me(h,[],this.config.videoWidth,this.config.videoHeight,void 0,e.timestamp,this.totalDurationMs,this.watermarkEnabled,void 0,this.unlicensedWatermark):h;w&&h.close();const C=e.timestamp-this.timestampOffset,P=await this.encoder.encodeFrame(v,C,e.duration??0,x);return v.close(),P}}catch(b){return h&&h.close(),p.emit(`Error processing frame at ${e.timestamp}ms: ${b instanceof Error?b.message:b+""}`,"error"),{data:new Uint8Array(0),timestamp:e.timestamp,duration:e.duration??0,isKeyFrame:!1}}}async compositeVideoOverlays(e,t){if(!this.videoOverlayProvider)return e;const r=await this.videoOverlayProvider(t);if(r.length===0)return e;const i=this.config.videoWidth,s=this.config.videoHeight,a=new OffscreenCanvas(i,s),o=a.getContext("2d");if(!o)return e;this.currentFilterCss.length>0&&(o.filter=this.currentFilterCss),o.drawImage(e,0,0,i,s),o.filter="none",e.close();for(const n of r)n.filterCss&&(o.filter=n.filterCss),n.isFullscreen?o.drawImage(n.bitmap,0,0,i,s):o.drawImage(n.bitmap,n.x/100*i,n.y/100*s,n.width/100*i,n.height/100*s),n.filterCss&&(o.filter="none"),n.bitmap.close();return createImageBitmap(a)}async processFrames(e,t=!1){var E,T,b,x;const r=[];(E=this.codecHandler)==null||E.resetForNewBatch();const i=(T=this.config.demuxer)==null?void 0:T.codecType,s=Se(i);p.emit(`[processFrames] frames=${e.length}, codecType=${i}, isH264=${s}, firstFrameTs=${(b=e[0])==null?void 0:b.timestamp}`,"debug"),this.config.videoCodec.toLowerCase().includes("avc");const a=new Map;let o=1/0;for(const w of this.tiledImages)o>w.startTimeMs&&(o=w.startTimeMs);for(const w of this.mediaItems)w.type==="image"&&o>w.startTimeMs&&(o=w.startTimeMs);for(const w of this.transitionItems)o>w.startTimeMs&&(o=w.startTimeMs);p.emit(`[processFrames] earliestCompositeTime=${o}, tiledImages=${this.tiledImages.length}, mediaItems=${this.mediaItems.length}`,"debug");const n=(x=this.config.demuxer)==null?void 0:x.codecType,d=Se(n);if(d&&!isFinite(o)){if(this.explicitTranscodeTimestampOffset!==null)this.timestampOffset=this.explicitTranscodeTimestampOffset;else{let v=1/0;for(const C of e)if(v>C.timestamp&&C.timestamp>=0&&C.isKeyFrame){v=C.timestamp;break}if(!isFinite(v))for(const C of e)v>C.timestamp&&C.timestamp>=0&&(v=C.timestamp);this.timestampOffset=v}this.h264Processor=new vt({decoderService:this.decoderService,encoder:this.encoder,timestampOffset:this.timestampOffset,progressCallback:this.progressCallback,processingStartTimeMs:this.processingStartTimeMs,processFrameFn:this.processFrame.bind(this),getOverlappingImages:this.getOverlappingImages.bind(this),h264Handler:this.codecHandler,abortSignal:this.abortSignal});const w=await this.h264Processor.processFrames(e);return this.finalizeProcessedFrames(w,this.timestampOffset)}const l=$e(n);if(l&&!isFinite(o)){if(this.explicitTranscodeTimestampOffset!==null)this.timestampOffset=this.explicitTranscodeTimestampOffset;else{let v=1/0;for(const C of e)if(v>C.timestamp&&C.timestamp>=0&&C.isKeyFrame){v=C.timestamp;break}if(!isFinite(v))for(const C of e)v>C.timestamp&&C.timestamp>=0&&(v=C.timestamp);this.timestampOffset=v}this.h265Processor=new wt({decoderService:this.decoderService,encoder:this.encoder,timestampOffset:this.timestampOffset,progressCallback:this.progressCallback,processingStartTimeMs:this.processingStartTimeMs,processFrameFn:this.processFrame.bind(this),getOverlappingImages:this.getOverlappingImages.bind(this),h265Handler:this.codecHandler,abortSignal:this.abortSignal,isReversed:this.isReversed});const w=await this.h265Processor.processFrames(e);return this.finalizeProcessedFrames(w,this.timestampOffset)}if(!d&&!l&&!isFinite(o)){let w=0;if(this.explicitTranscodeTimestampOffset!==null)w=this.explicitTranscodeTimestampOffset;else{let C=1/0;for(const P of e)C>P.timestamp&&P.timestamp>=0&&(C=P.timestamp);w=C}this.vp8vp9Processor=new bt({decoderService:this.decoderService,encoder:this.encoder,timestampOffset:w,progressCallback:this.progressCallback,processingStartTimeMs:this.processingStartTimeMs,processFrameFn:this.processFrame.bind(this),getOverlappingImages:this.getOverlappingImages.bind(this),vp8vp9Handler:this.codecHandler,abortSignal:this.abortSignal});const v=await this.vp8vp9Processor.processFrames(e);return this.finalizeProcessedFrames(v,w)}if(!isFinite(o)){let w=1/0;for(const A of e)(A.trackNumber??1)===1&&w>A.timestamp&&(!t&&0>A.timestamp||(w=A.timestamp));isFinite(w)||(w=0);const v=w,C=this.isTranscoding||t;let P=0;for(const A of e){const S=A.timestamp-v;if(0>S){if(A.isKeyFrame&&C)try{await this.processFrame(A,!1)}catch{}continue}P++;let M=A.isKeyFrame??!1;if(C){const $=A.trackNumber||1,F=a.get($)??-1/0;P!==1&&2e3>S-F||(M=!0,a.set($,S))}if(C&&M){const $=await this.processFrame({...A,isKeyFrame:!0},!0);r.push({...$,timestamp:S,isKeyFrame:!0,compositionOffset:0,trackNumber:A.trackNumber})}else r.push({data:A.data,timestamp:S,duration:A.duration??0,isKeyFrame:M,compositionOffset:A.compositionOffset,trackNumber:A.trackNumber})}return{frames:r,timestampOffset:v}}let c=-1;for(let w=0;e.length>w;w++)if(o>=e[w].timestamp&&e[w].isKeyFrame&&e[w].isDisplayable!==!1)c=w;else if(e[w].timestamp>o)break;let h=0;if(0>c){for(let w=0;e.length>w;w++)if(e[w].isKeyFrame&&e[w].isDisplayable!==!1){h=w;break}}else h=c;let m=0,u=1/0;for(const w of e)w.timestamp>=0&&u>w.timestamp&&(u=w.timestamp);if(m=u!==1/0?u:0,this.isTranscoding&&this.webCodecsCodec.toLowerCase().startsWith("avc1")){const w=e.findIndex(v=>v.isKeyFrame);0>w||(h=w,w>0&&!this.config.videoCodecPrivate&&p.emit(`[FrameProcessor] WARNING: H.264 transcoding without codecPrivate - skipping first ${w} frames before keyframe at index ${h}. First keyframe at ${e[h].timestamp}ms, min positive timestamp=${u}ms. Normalizing timestamps with offset=${m}ms to start output at 0ms.`,"warn"))}const f=this.hasActiveOverlays();if(d){this.h264Processor=new vt({decoderService:this.decoderService,encoder:this.encoder,timestampOffset:m,progressCallback:this.progressCallback,processingStartTimeMs:this.processingStartTimeMs,processFrameFn:this.processFrame.bind(this),getOverlappingImages:this.getOverlappingImages.bind(this),h264Handler:this.codecHandler,abortSignal:this.abortSignal});const w=await this.h264Processor.processFrames(e);return this.finalizeProcessedFrames(w,m)}if(l){this.h265Processor=new wt({decoderService:this.decoderService,encoder:this.encoder,timestampOffset:m,progressCallback:this.progressCallback,processingStartTimeMs:this.processingStartTimeMs,processFrameFn:this.processFrame.bind(this),getOverlappingImages:this.getOverlappingImages.bind(this),h265Handler:this.codecHandler,abortSignal:this.abortSignal,isReversed:this.isReversed});const w=await this.h265Processor.processFrames(e);return this.finalizeProcessedFrames(w,m)}if(!d&&!l){this.vp8vp9Processor=new bt({decoderService:this.decoderService,encoder:this.encoder,timestampOffset:m,progressCallback:this.progressCallback,processingStartTimeMs:this.processingStartTimeMs,processFrameFn:this.processFrame.bind(this),getOverlappingImages:this.getOverlappingImages.bind(this),vp8vp9Handler:this.codecHandler,abortSignal:this.abortSignal});const w=await this.vp8vp9Processor.processFrames(e);return this.finalizeProcessedFrames(w,m)}for(let w=0;e.length>w;w++)try{const v=e[w],C=v.timestamp-m,P=v.trackNumber||1,A=a.get(P)??-1/0,S=ii(this.mediaItems,v.timestamp).length>0,M=this.codecHandler.shouldPassthroughFrame(S,!1,!1,v.isKeyFrame??!1),$=!(w!==h&&2e3>C-A||M.shouldPassthrough);if($&&a.set(P,C),h>w&&this.isTranscoding&&this.webCodecsCodec.toLowerCase().startsWith("avc1")&&!f)continue;if(h>w&&!this.isTranscoding)if(r.length===0&&f){const F=await this.processFrame(v,!0);r.push({...F,timestamp:C,isKeyFrame:!0,compositionOffset:0,trackNumber:v.trackNumber})}else r.push({data:v.data,timestamp:C,duration:v.duration??0,isKeyFrame:v.isKeyFrame??!1,compositionOffset:v.compositionOffset,trackNumber:v.trackNumber});else if(w===h){const F=await this.processFrame(v,!0);r.push({...F,timestamp:C,isKeyFrame:!0,compositionOffset:0,trackNumber:v.trackNumber})}else{const F=await this.processFrame(v,$);r.push({...F,timestamp:C,isKeyFrame:!!$||F.isKeyFrame,compositionOffset:0,trackNumber:v.trackNumber})}if(this.progressCallback){const F=Date.now(),k=F-this.processingStartTimeMs,L=w-h+1,O=e.length-h;this.progressCallback({percentage:Math.round(L/O*100),frameProcessed:w+1,totalFrames:e.length,elapsedTimeMs:k,estimatedTimeRemainingMs:Math.round((O-L)*(O>0?k/L:0)),startTimeMs:this.processingStartTimeMs,currentTimeMs:F})}}catch(v){throw p.emit(`Failed to process frame at ${e[w].timestamp}ms: ${v instanceof Error?v.message:v+""}`,"error"),v}const g=r.filter(w=>w.data.byteLength>0);return g.length===0&&p.emit("All frames were filtered out during processing. Check for decoder errors.","error"),this.h264Processor&&this.h264Processor.close(),this.h265Processor&&this.h265Processor.close(),this.vp8vp9Processor&&this.vp8vp9Processor.close(),this.codecHandler&&this.codecHandler.close(),{frames:g,timestampOffset:m}}prunExpiredImages(e){for(;this.tiledImages.length>this.activeImageIndex&&e>=this.tiledImages[this.activeImageIndex].startTimeMs+this.tiledImages[this.activeImageIndex].durationMs;)this.activeImageIndex++}getSegmentRevealScale(e){for(const t of this.transitionItems){if(t.startTimeMs>e||e>=t.startTimeMs+t.durationMs)continue;const r=Pe((e-t.startTimeMs)/t.durationMs),i=He(t.transitionType,r);if(i!==void 0)return i}}getOverlappingImages(e){const t=this.tiledImages.filter(i=>e>=i.startTimeMs&&i.startTimeMs+i.durationMs>e&&(this.currentSegmentGuid===null||i.groupId===void 0||i.groupId===this.currentSegmentGuid)).map(i=>{if(!(i.fadeInDurationMs||i.fadeOutDurationMs||i.startTransitionType||i.endTransitionType))return i;const s=e-i.startTimeMs;let a,o,n=1;if(i.fadeInDurationMs&&i.fadeInDurationMs>0&&s>=0&&i.fadeInDurationMs>s)if(i.startTransitionType){const d=Pe(s/i.fadeInDurationMs);a=ht(i.startTransitionType,d,i.overlayWidth??i.width,i.overlayHeight??i.height);const l=He(i.startTransitionType,d);l!==void 0&&(o=l)}else n=Math.min(n,s/i.fadeInDurationMs);if(i.fadeOutDurationMs&&i.fadeOutDurationMs>0){const d=i.durationMs-s;if(i.fadeOutDurationMs>d)if(i.endTransitionType){const l=Pe(1-d/i.fadeOutDurationMs),c=ht(i.endTransitionType,l,i.overlayWidth??i.width,i.overlayHeight??i.height);c&&(a=c);const h=He(i.endTransitionType,l);h!==void 0&&(o=h)}else n=Math.min(n,d/i.fadeOutDurationMs)}return{...i,opacity:Math.max(0,Math.min(1,n)),clipRect:a,revealScale:o}}).sort((i,s)=>(i.zIndex||0)-(s.zIndex||0)),r=this.transitionItems.filter(()=>this.currentSegmentGuid===null||!0);for(const i of r){const s=i.startTimeMs;if(e>=s&&s+i.durationMs>=e){const a=Pe((e-s)/i.durationMs),o=this.config.videoWidth,n=this.config.videoHeight,d=i.transitionType?ti(i.transitionType,a,o,n):void 0;if(d&&d.width>0&&d.height>0){const l=new Uint8Array(d.width*d.height*4);for(let c=0;l.length>c;c+=4)l[c]=0,l[c+1]=0,l[c+2]=0,l[c+3]=255;t.push({data:l,width:d.width,height:d.height,startTimeMs:s,durationMs:i.durationMs,x:d.x,y:d.y,overlayWidth:d.width,overlayHeight:d.height,zIndex:i.zIndex||999999,opacity:1})}else if(!d){const l=i.transitionType==="FadeIn"?1-a:a,c=new Uint8Array(o*n*4);for(let h=0;c.length>h;h+=4)c[h]=0,c[h+1]=0,c[h+2]=0,c[h+3]=255;t.push({data:c,width:o,height:n,startTimeMs:s,durationMs:i.durationMs,x:0,y:0,overlayWidth:o,overlayHeight:n,zIndex:i.zIndex||999999,opacity:l})}}}return t.sort((i,s)=>(i.zIndex||0)-(s.zIndex||0)),t}hasActiveOverlays(){return ri(this.mediaItems)||this.tiledImages.some(e=>e.isFrame)}async loadFrameChildItems(e,t,r,i){const s=[];for(const a of e)if(a.type==="video"&&a.items)for(const o of a.items)o.type==="frame"&&s.push({...o,parentVideoGuid:a.guid||""});for(const a of s){const o=At();if(!o.resolveFrameImage){p.emit("No frame asset resolver configured; skipping frame "+a.frameId,"warn");continue}let n;try{n=await o.resolveFrameImage(a.frameId)}catch(d){p.emit(`Frame asset resolver threw for ${a.frameId}: ${d}`,"error");continue}if(n)try{const d=typeof n=="string"?await(await fetch(n)).blob():n,l=d.type==="image/svg+xml"||(typeof n=="string"?n:"").endsWith(".svg"),c=new OffscreenCanvas(r,i).getContext("2d");if(!c)continue;if(l)await new Promise((u,f)=>{const g=URL.createObjectURL(d),E=new Image;E.onload=()=>{c.drawImage(E,0,0,r,i),URL.revokeObjectURL(g),u()},E.onerror=()=>{URL.revokeObjectURL(g),f(Error("Failed to load SVG frame image"))},E.src=g});else{const u=await createImageBitmap(d);c.drawImage(u,0,0,r,i),u.close()}const h=c.getImageData(0,0,r,i),m=new Uint8Array(h.data);this.tiledImages.push({data:m,width:r,height:i,startTimeMs:a.startTimeMs,durationMs:a.durationMs===-1?t:a.durationMs,x:0,y:0,overlayWidth:r,overlayHeight:i,zIndex:a.zIndex||999998,isFrame:!0,groupId:a.parentVideoGuid}),p.emit("Loaded frame overlay: "+a.frameId,"debug")}catch(d){p.emit(`Failed to load frame asset ${a.frameId}: ${d}`,"error")}else p.emit("Frame asset not resolved for frameId: "+a.frameId,"warn")}}async reinitializeDecoder(e,t,r){if(this.decoderService)try{await this.decoderService.close()}catch{}let i;this.h264Processor&&(this.h264Processor.close(),this.h264Processor=null),this.h265Processor&&(this.h265Processor.close(),this.h265Processor=null),this.vp8vp9Processor&&(this.vp8vp9Processor.close(),this.vp8vp9Processor=null),this.config.videoCodec=e,this.config.videoCodecPrivate=t,this.config.demuxer=r,this.webCodecsCodec=he(e,t);try{const a=await r.getCodecCapabilities();i={webCodecsCodec:a.webCodecsCodec,requiresKeyframeAfterConfigure:a.requiresKeyframeAfterConfigure??!1},this.webCodecsCodec=i.webCodecsCodec}catch{i=this.getDefaultCodecCapabilities()}const s=r.codecType;this.codecHandler&&this.codecHandler.close(),this.codecHandler=$e(s)?new Mt(this.tiledImages):Se(s)?new yt(this.tiledImages):new Ct,this.decoderService=new Ze({matroskaId:e,webCodecsCodec:this.webCodecsCodec,width:this.config.videoWidth,height:this.config.videoHeight,codecPrivate:t,requiresKeyframeAfterConfigure:i.requiresKeyframeAfterConfigure,codecType:r.codecType}),p.emit(`Reinitialized decoder for new source: ${e} (webCodecs: ${this.webCodecsCodec})`,"debug")}async processBlackFrame(e,t,r=!1){if(!this.encoder)throw Error("FrameProcessor not initialized");const i=new OffscreenCanvas(this.config.videoWidth,this.config.videoHeight),s=i.getContext("2d");if(!s)throw Error("Failed to get canvas 2D context for black frame");s.fillStyle="#000000",s.fillRect(0,0,this.config.videoWidth,this.config.videoHeight);let a=await createImageBitmap(i);const o=this.getOverlappingImages(e);if(o.length>0||this.watermarkEnabled&&this.totalDurationMs>0&&e>=this.totalDurationMs-5e3||this.unlicensedWatermark){const l=o.length>0?this.compositionService.convertToCompositedImages(o):[],c=await Me(a,l,this.config.videoWidth,this.config.videoHeight,void 0,e,this.totalDurationMs,this.watermarkEnabled,void 0,this.unlicensedWatermark);a.close(),a=c}const n=e-this.timestampOffset,d=await this.encoder.encodeFrame(a,n,t,r);return a.close(),d}async processTitleFrame(e,t,r,i=!1){if(!this.encoder)throw Error("FrameProcessor not initialized");let s=await createImageBitmap(e.canvas);const a=this.getOverlappingImages(t);if(a.length>0||this.totalDurationMs>0&&t>=this.totalDurationMs-5e3||this.unlicensedWatermark){const d=a.length>0?this.compositionService.convertToCompositedImages(a):[],l=await Me(s,d,this.config.videoWidth,this.config.videoHeight,void 0,t,this.totalDurationMs,this.watermarkEnabled,void 0,this.unlicensedWatermark);s.close(),s=l}const o=t-this.timestampOffset,n=await this.encoder.encodeFrame(s,o,r,i);return s.close(),n}async close(){if(this.h264Processor&&(this.h264Processor.close(),this.h264Processor=null),this.vp8vp9Processor&&(this.vp8vp9Processor.close(),this.vp8vp9Processor=null),this.codecHandler&&(this.codecHandler.close(),this.codecHandler=null),this.decoderService)try{await this.decoderService.close()}catch{}if(this.encoder)try{await this.encoder.close()}catch{}}},Si=class{constructor(e){y(this,"encoder",null);y(this,"config");y(this,"encodedChunks",[]);y(this,"isConfigured",!1);y(this,"codecDescription",null);this.config=e}async initialize(){if(this.encoder)return;this.encoder=new AudioEncoder({output:(t,r)=>{var s;const i=new Uint8Array(t.byteLength);if(t.copyTo(i),this.encodedChunks.length===0&&i.filter(a=>a!==0).length===0&&p.emit("Warning: First encoded audio chunk is all zeros","warn"),this.encodedChunks.push({data:i,timestamp:t.timestamp,duration:t.duration??0,type:t.type}),((s=r==null?void 0:r.decoderConfig)==null?void 0:s.description)&&!this.codecDescription){const a=r.decoderConfig.description;if(a instanceof ArrayBuffer?this.codecDescription=new Uint8Array(a):ArrayBuffer.isView(a)&&(this.codecDescription=new Uint8Array(a.buffer,a.byteOffset,a.byteLength)),this.codecDescription&&this.codecDescription.length>=2){const o=(7&this.codecDescription[0])<<1|this.codecDescription[1]>>7&1,n=[96e3,88200,64e3,48e3,44100,32e3,24e3,22050,16e3,12e3,11025,8e3,7350],d=n.length>o?n[o]:null;d&&d!==this.config.sampleRate&&p.emit(`Audio encoder sample rate mismatch: configured ${this.config.sampleRate}Hz, but AudioSpecificConfig indicates ${d}Hz`,"warn")}}},error(t){p.emit("AudioEncoder error: "+t.message,"error")}});const e={codec:this.config.codec,sampleRate:this.config.sampleRate,numberOfChannels:this.config.numberOfChannels};this.config.bitrate&&(e.bitrate=this.config.bitrate);try{this.encoder.configure(e),this.isConfigured=!0}catch(t){const r="Failed to configure audio encoder: "+(t instanceof Error?t.message:t+"");throw p.emit(r,"error"),Error(r)}}encodeAudioChunk(e){if(!this.encoder||!this.isConfigured)throw Error("AudioEncoder not initialized");this.encoder.encode(e)}async flushAndCollect(){if(!this.encoder||!this.isConfigured)throw Error("AudioEncoder not initialized");return await this.encoder.flush(),[...this.encodedChunks]}async encodeAudioData(e){if(!this.encoder||!this.isConfigured)throw Error("AudioEncoder not initialized");const t=this.encodedChunks.length;return this.encoder.encode(e),await this.encoder.flush(),this.encodedChunks.slice(t)}async encodeAudioDataBatch(e){if(!this.encoder||!this.isConfigured)throw Error("AudioEncoder not initialized");return this.encodedChunks=[],new Promise((t,r)=>{try{for(const i of e)this.encoder.encode(i);this.encoder.flush().then(()=>{t([...this.encodedChunks])}).catch(r)}catch(i){r(i)}})}getCodecDescription(){return this.codecDescription}getEncodedChunks(){return[...this.encodedChunks]}clearEncodedChunks(){this.encodedChunks=[]}async close(){if(this.encoder)try{await this.encoder.flush(),this.encoder.close(),this.encoder=null,this.isConfigured=!1,this.encodedChunks=[]}catch{}}},xi=class{constructor(e){y(this,"config");y(this,"tracks",new Map);this.config=e}addTrack(e){const t=this.tracks.get(e.id)||[];t.push(e),this.tracks.set(e.id,t)}addTracksFromTimeline(e,t){var r;for(const i of e){const s=t.get(i.id);s?(p.emit(`Adding audio track to mixer: ${i.fileName} - startTime=${i.startTimeMs}ms, duration=${i.durationMs}ms, volume=${i.volume??100}%, zIndex=${i.zIndex??0}, audioDataFrames=${s.numberOfFrames}, audioDataDurationMs=${(s.numberOfFrames/s.sampleRate*1e3).toFixed(0)}ms`,"debug"),this.addTrack({id:i.id,startTimeMs:i.startTimeMs,trimStartMs:i.trimStartMs,durationMs:i.durationMs,volume:i.volume??100,zIndex:i.zIndex??0,speed:i.speed??1,isReversed:i.isReversed,audioData:s,bleeps:(r=i.bleeps)==null?void 0:r.map(a=>({guid:a.guid,bleepKind:a.bleepKind,startTimeMs:a.startTimeMs,durationMs:a.durationMs}))})):p.emit(`Audio track '${i.fileName}' (id: ${i.id}) not found in audioDataMap. Available IDs: ${Array.from(t.keys()).join(", ")}`,"error")}}async mix(){const e=this.config.outputSampleRate,t=this.config.outputChannelCount,r=Math.ceil(this.config.totalDurationMs/1e3*e);p.emit(`AudioMixer.mix: totalDurationMs=${this.config.totalDurationMs.toFixed(2)}ms, totalSamples=${r}, sampleRate=${e}Hz, channels=${t}`,"debug");const i=[];for(let c=0;t>c;c++)i.push(new Float32Array(r));const s=[];for(const c of this.tracks.values())s.push(...c);s.sort((c,h)=>(c.zIndex??0)-(h.zIndex??0));for(const c of s)await this.mixSegment(c,i,e);let a=0;const o=Math.min(1e4,i[0].length),n=Math.max(1,Math.floor(i[0].length/o));for(let c=0;o>c;c++)Math.abs(i[0][Math.min(c*n,i[0].length-1)])>1e-4&&a++;a===0&&s.length>0&&p.emit("Warning: Mixed audio output is silent","warn");const d=1024*Math.floor(e/1024),l=[];for(let c=0;r>c;c+=d){const h=Math.min(d,r-c),m=Math.floor(c/e*1e6),u=[];for(let f=0;t>f;f++){const g=new ArrayBuffer(h*Float32Array.BYTES_PER_ELEMENT),E=new Float32Array(g);for(let T=0;h>T;T++)E[T]=i[f][c+T];u.push(E)}try{const f=this.interleavePlanarBuffers(u),g=new AudioData({format:"f32-planar",sampleRate:e,numberOfFrames:h,numberOfChannels:t,timestamp:m,data:f});l.push(g)}catch(f){p.emit(`Failed to create AudioData chunk at offset ${c}: ${f instanceof Error?f.message:f+""}`,"error")}}return l}async mixSegment(e,t,r){var E,T;if(!e.audioData)return void p.emit("No audio data for segment "+e.id,"warn");const i=e.audioData,s=Math.floor(e.startTimeMs/1e3*r),a=e.volume/100,o=e.speed??1,n=i,d=Array.isArray(n.channelBuffers),l=i.sampleRate,c=i.numberOfChannels,h=i.numberOfFrames,m=Math.floor(Math.max(0,e.trimStartMs-(n.sourceStartOffsetMs??0))/1e3*l),u=Math.min(h-m,Math.floor(e.durationMs*o/1e3*l));p.emit(`mixSegment: startTimeMs=${e.startTimeMs.toFixed(2)}ms → startSample=${s} (at ${(s/r*1e3).toFixed(2)}ms in output), trimStartMs=${e.trimStartMs.toFixed(2)}ms → trimOffsetSamples=${m}, duration=${e.durationMs.toFixed(2)}ms, sourceSamplesToRead=${u}, outputSampleRate=${r}Hz`,"debug");const f=l!==r||o!==1;if(f){const b=l/r>1?"downsampling":"upsampling";p.emit("Resampling audio...","log"),p.emit(`Audio ${b} for segment ${e.id}: ${l}Hz → ${r}Hz`,"debug")}const g=[];if(d){const b=i,x=b.channelBuffers[0];p.emit(`  Raw buffer details: sourceFrames=${h}, trimOffsetSamples=${m}, sourceSamplesToRead=${u}, actualBufferLength=${(x==null?void 0:x.length)||0}, readRange=[${m} to ${m+u}], sampleAtTrimPos=${((E=x==null?void 0:x[m])==null?void 0:E.toFixed(6))||"N/A"}, sampleAt0=${((T=x==null?void 0:x[0])==null?void 0:T.toFixed(6))||"N/A"}`,"debug");for(let w=0;c>w;w++){const v=b.channelBuffers[w].subarray(m,m+u);g.push(v)}}else{const b=i.format||"f32-planar",x=b.includes("s16")?2:4;try{for(let w=0;c>w;w++){const v=new ArrayBuffer(u*x);let C;if(i.copyTo(v,{planeIndex:w,frameOffset:m,frameCount:u}),b.includes("s16")){const P=new Int16Array(v);C=new Float32Array(u);for(let A=0;u>A;A++)C[A]=P[A]/32768}else if(b.includes("s32")){const P=new Int32Array(v);C=new Float32Array(u);for(let A=0;u>A;A++)C[A]=P[A]/2147483648}else C=new Float32Array(v);g.push(C)}}catch(w){return void p.emit(`Failed to copy audio data for segment ${e.id}: ${w instanceof Error?w.message:w+""}`,"error")}}if(e.isReversed)for(let b=0;g.length>b;b++)g[b].reverse();if(e.bleeps&&e.bleeps.length>0){for(let x=0;g.length>x;x++){const w=new Float32Array(g[x].length);w.set(g[x]),g[x]=w}const b=1e3;for(const x of e.bleeps){const w=Math.floor(x.startTimeMs/1e3*l*o),v=Math.floor(x.durationMs/1e3*l*o),C=Math.max(0,w),P=Math.min(u,C+v);if(x.bleepKind==="silent")for(let A=0;g.length>A;A++){const S=g[A];for(let M=C;P>M;M++)S[M]=0}else{const A=2*Math.PI*b/l,S=.6;for(let M=0;g.length>M;M++){const $=g[M];for(let F=C;P>F;F++)$[F]=Math.sin(A*(F-C))*S}}}}if(f){const b=r/(l*o);for(let x=0;Math.floor(u*b)>x;x++){const w=s+x;if(w>=t[0].length)break;const v=x/b,C=Math.floor(v),P=v-C;for(let A=0;Math.min(c,t.length)>A;A++){let S;if(u>C+1){const M=g[A][C];S=M+(g[A][C+1]-M)*P}else S=g[A][C];t[A][w]=Math.max(-1,Math.min(1,t[A][w]+S*a))}}}else for(let b=0;u>b;b++){const x=s+b;if(x>=t[0].length)break;for(let w=0;Math.min(c,t.length)>w;w++)t[w][x]=Math.max(-1,Math.min(1,t[w][x]+g[w][b]*a))}}interleavePlanarBuffers(e){const t=e.length,r=e[0].length,i=new Float32Array(t*r);for(let s=0;t>s;s++)i.set(e[s],s*r);return i.buffer}clear(){this.tracks.clear()}},Fi={0:[44100,48e3,32e3],2:[22050,24e3,16e3],3:[11025,12e3,8e3]},Ei={0:[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320,0],2:[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160,0]},Ti={0:1152,2:576,3:576},xt=class{static parse(e){const t=new Uint8Array(e);let r=0;r=this.skipID3v2Tag(t,r);const i=[];let s=0,a=0,o=0;for(;t.length-4>r;){if(t[r]!==255||224&~t[r+1]){r++;continue}const n=this.parseHeader(t,r);if(!n){r++;continue}if(r+n.frameSize>t.length)break;a===0&&(a=n.sampleRate,o=n.channels);const d=Math.floor(n.samplesPerFrame/n.sampleRate*1e6),l=t.slice(r,r+n.frameSize);i.push({data:l,timestamp:s,duration:d,sampleRate:n.sampleRate,channels:n.channels,samplesPerFrame:n.samplesPerFrame}),s+=d,r+=n.frameSize}if(i.length===0)throw Error("No valid MP3 frames found in file");return{frames:i,sampleRate:a,channels:o,duration:s/1e6}}static skipID3v2Tag(e,t){return t+10>e.length||e[t]!==73||e[t+1]!==68||e[t+2]!==51?t:t+10+((127&e[t+6])<<21|(127&e[t+7])<<14|(127&e[t+8])<<7|127&e[t+9])}static parseHeader(e,t){if(t+4>e.length)return null;const r=e[t+1],i=e[t+2];if(e[t]!==255||224&~r)return null;const s=r>>3&3,a=s===0?3:s===2?2:s===3?0:-1;if(a===-1||(r>>1&3)!=1)return null;const o=i>>4&15;if(o===0||o===15)return null;const n=i>>2&3;if(n===3)return null;const d=i>>1&1,l=(e[t+3]>>6&3)==3?1:2,c=Fi[a][n],h=Ti[a];return{frameSize:Math.floor(h/8*1e3*Ei[a===0?0:2][o]/c)+d,sampleRate:c,channels:l,samplesPerFrame:h}}},qe=class{constructor(e){y(this,"config");y(this,"decoder",null);y(this,"encoder",null);y(this,"mixer",null);y(this,"hasSourceAudio",!1);y(this,"isPassthrough",!1);y(this,"actualOutputCodec",null);y(this,"actualOutputSampleRate",48e3);y(this,"actualOutputChannels",2);this.config=e,this.hasSourceAudio=!!e.sourceAudioCodec}isPassthroughMode(){return this.isPassthrough}getSourceCodecInfo(){if(!this.hasSourceAudio)return null;let e=this.config.sourceAudioCodecPrivate;if(e&&(this.config.sourceAudioCodec==="mp4a"||this.config.sourceAudioCodec==="A_AAC")){const t=this.extractAudioSpecificConfig(e);t&&(e=t)}return{codec:this.config.sourceAudioCodec,codecPrivate:e,sampleRate:this.config.sourceAudioSampleRate||48e3,channels:this.config.sourceAudioChannels||2}}getOutputCodecInfo(){return{codec:this.config.outputCodec||"opus",sampleRate:this.config.outputSampleRate||48e3,channels:this.config.outputChannels||2}}static async detectActualSampleRate(e){const t=e.name.toLowerCase();if(t.endsWith(".wav")){const r=await e.arrayBuffer(),i=new Uint8Array(r),s=new DataView(r);if(String.fromCharCode(i[0],i[1],i[2],i[3])!=="RIFF")throw Error("Invalid WAV file: missing RIFF header");let a=12;for(;i.length-8>a;){const o=String.fromCharCode(i[a],i[a+1],i[a+2],i[a+3]),n=s.getUint32(a+4,!0);if(o==="fmt "){const d=s.getUint16(a+10,!0);return{sampleRate:s.getUint32(a+12,!0),channels:d}}a+=8+n}throw Error("Invalid WAV file: fmt chunk not found")}if(t.endsWith(".mp3")){const r=await e.arrayBuffer(),i=xt.parse(r);let s=0,a=0;const o=new AudioDecoder({output(m){s===0&&(s=m.sampleRate,a=m.numberOfChannels),m.close()},error(m){p.emit("MP3 sample rate detection error: "+m.message,"error")}}),n={codec:"mp3",sampleRate:i.sampleRate,numberOfChannels:i.channels};if(!(await AudioDecoder.isConfigSupported(n)).supported)throw Error("MP3 codec not supported by browser");o.configure(n);const d=new Uint8Array(r);let l=0;10>d.length||d[0]!==73||d[1]!==68||d[2]!==51||(l=10+((127&d[6])<<21|(127&d[7])<<14|(127&d[8])<<7|127&d[9]));const c=d.slice(l,l+Math.min(1e4,d.length-l)),h=new EncodedAudioChunk({type:"key",timestamp:0,data:c});if(o.decode(h),await o.flush(),o.close(),s===0)throw Error("Failed to decode MP3 file to detect sample rate");return{sampleRate:s,channels:a}}if(t.endsWith(".m4a")||t.endsWith(".aac"))try{const r=await e.arrayBuffer(),i=new AudioContext,s=await i.decodeAudioData(r),a=s.sampleRate,o=s.numberOfChannels;return await i.close(),{sampleRate:a,channels:o}}catch(r){throw Error("Failed to decode M4A file: "+(r instanceof Error?r.message:r+""))}if(t.endsWith(".opus")||t.endsWith(".ogg")||t.endsWith(".webm"))try{const r=await e.arrayBuffer(),i=new AudioContext,s=await i.decodeAudioData(r),a=s.sampleRate,o=s.numberOfChannels;return await i.close(),{sampleRate:a,channels:o}}catch(r){return p.emit("Opus/Ogg sample rate detection failed, using default 48kHz: "+(r instanceof Error?r.message:r+""),"warn"),{sampleRate:48e3,channels:2}}return p.emit(`Unsupported audio format ${e.name}, using default 48kHz stereo`,"warn"),{sampleRate:48e3,channels:2}}static async detectAudioSampleRate(e){const t=e.name.toLowerCase();if(t.endsWith(".mp3"))return-1;if(t.endsWith(".wav")){const r=await e.arrayBuffer(),i=new Uint8Array(r),s=new DataView(r);if(String.fromCharCode(i[0],i[1],i[2],i[3])!=="RIFF")throw Error("Invalid WAV file: missing RIFF header");let a=12;for(;i.length-8>a;){const o=String.fromCharCode(i[a],i[a+1],i[a+2],i[a+3]),n=s.getUint32(a+4,!0);if(o==="fmt ")return s.getUint32(a+12,!0);a+=8+n}throw Error("Invalid WAV file: fmt chunk not found")}return 48e3}async initialize(e){const t=this.config.outputSampleRate||48e3,r=this.config.outputChannels||2;let i=this.config.outputCodec||"opus";const s=this.config.outputBitrate||128e3;let a=i;i==="aac"&&(a="mp4a.40.2");let o={codec:a,sampleRate:t,numberOfChannels:r,bitrate:s};try{if(!(await AudioEncoder.isConfigSupported(o)).supported){if(i!=="aac")throw Error(`Audio codec ${a} is not supported by this browser`);{const n=[{codec:"mp4a.40.2",sampleRate:48e3,bitrate:128e3},{codec:"mp4a.40.2",sampleRate:44100,bitrate:128e3},{codec:"mp4a.40.2",sampleRate:48e3,bitrate:192e3},{codec:"mp4a.40.2",sampleRate:44100,bitrate:192e3}];let d=!1;for(const l of n){const c={codec:l.codec,sampleRate:l.sampleRate,numberOfChannels:r,bitrate:l.bitrate};try{if((await AudioEncoder.isConfigSupported(c)).supported){a=l.codec,o=c,l.sampleRate!==t&&(p.emit(`AAC: using ${l.sampleRate}Hz (${t}Hz not supported)`,"debug"),this.actualOutputSampleRate=l.sampleRate),d=!0;break}}catch{}}if(!d&&(p.emit("AAC audio codec not supported by browser, falling back to Opus","warn"),i="opus",a="opus",o={codec:a,sampleRate:t,numberOfChannels:r,bitrate:s},!(await AudioEncoder.isConfigSupported(o)).supported))throw Error("Neither AAC nor Opus audio codecs are supported by this browser")}}}catch(n){throw p.emit("Audio encoder validation failed: "+(n instanceof Error?n.message:n+""),"error"),n}this.encoder=new Si({codec:o.codec,sampleRate:o.sampleRate,numberOfChannels:o.numberOfChannels,bitrate:o.bitrate}),await this.encoder.initialize(),this.mixer=new xi({outputSampleRate:o.sampleRate,outputChannelCount:r,totalDurationMs:e.maxDurationMs}),this.actualOutputCodec=i,this.actualOutputSampleRate=o.sampleRate,this.actualOutputChannels=o.numberOfChannels,p.emit(`AudioProcessor initialized: ${i} (${o.codec}) @ ${o.sampleRate}Hz, ${o.numberOfChannels}ch, ${o.bitrate}bps`,"debug")}async processAudio(e){var f,g,E,T;this.isPassthrough=!1;const t=e.droppedAudio.filter(b=>b.isVideoAudio),r=t[0],i=r!==void 0&&(r.volume??100)>0,s=e.droppedAudio.some(b=>!b.isVideoAudio&&b.audioFile instanceof File);if(!i&&!s)return p.emit("No audio sources to process, skipping audio encoding","log"),[];const a=r?r.volume??100:0,o=r?r.startTimeMs??0:0,n=r?r.durationMs:e.videoDurationMs,d=r?r.trimStartMs??0:0,l=r?r.maxDurationMs:void 0;if(t.length===1&&i&&!s&&a===100&&o===0&&d===0&&(!r||!l||n===l))return this.isPassthrough=!0,[];if(i&&!s){const b=[];a!==100&&b.push(`volume=${a}%`),o!==0&&b.push(`startTime=${o}ms`),d!==0&&b.push(`trimStartMs=${d}ms`),r&&l&&n!==l&&b.push(`duration=${n}ms (source file=${l}ms) - audio has been terminated/trimmed`),p.emit(`Audio mixing required: Video audio has been modified (${b.join(", ")})`,"debug")}else s&&p.emit("Audio mixing required: Timeline audio tracks present","debug");if(this.isPassthrough=!1,!this.mixer||!this.encoder)throw Error("AudioProcessor not initialized");const c=new Map;if(await this.processTimelineAudio(e,c),e.droppedAudio.length>0){p.emit(`Adding ${e.droppedAudio.length} audio track(s) to mixer...`,"debug");const b=[];for(const x of e.droppedAudio)c.has(x.id)||b.push(`${x.fileName} (id: ${x.id})`);b.length>0&&p.emit(`WARNING: ${b.length} audio track(s) not found in audioDataMap. Ensure droppedAudio[].id matches mediaItems[].guid. Missing: ${b.join(", ")}`,"warn"),p.emit(`[AudioProcessor] Passing ${e.droppedAudio.length} tracks to mixer:`,"debug"),e.droppedAudio.forEach((x,w)=>{p.emit(`  Track ${w}: id=${x.id}, fileName=${x.fileName}, startTimeMs=${x.startTimeMs.toFixed(2)}, trimStartMs=${x.trimStartMs.toFixed(2)}, durationMs=${x.durationMs.toFixed(2)}, isVideoAudio=${x.isVideoAudio}`,"debug")}),this.mixer.addTracksFromTimeline(e.droppedAudio,c)}const h=e.droppedAudio.filter(b=>c.has(b.id)).length;if(h===0)return p.emit("No audio tracks to mix, skipping audio encoding","log"),[];p.emit(`Mixing ${h} audio track(s)...`,"debug");const m=await this.mixer.mix();p.emit(`Mixed audio: ${m.length} AudioData chunks, first chunk: timestamp=${((f=m[0])==null?void 0:f.timestamp)||0}us, last chunk: timestamp=${((g=m[m.length-1])==null?void 0:g.timestamp)||0}us`,"debug");for(const b of c.values())b.close();c.clear(),p.emit("Encoding mixed audio...","debug");for(let b=0;m.length>b;b++){const x=m[b];try{this.encoder.encodeAudioChunk(x),x.close(),b%10==0&&e.onProgress&&e.onProgress({percentage:Math.floor((b+1)/m.length*100),samplesProcessed:b+1,totalSamples:m.length,elapsedTimeMs:0,estimatedTimeRemainingMs:0})}catch(w){p.emit(`Failed to encode audio chunk ${b}: ${w instanceof Error?w.message:w+""}`,"error")}}const u=await this.encoder.flushAndCollect();return p.emit(`Audio encoding complete: ${u.length} chunks, first: timestamp=${((E=u[0])==null?void 0:E.timestamp)||0}ms, last: timestamp=${((T=u[u.length-1])==null?void 0:T.timestamp)||0}ms`,"debug"),u}extractAudioSpecificConfig(e){try{for(let t=0;e.length-3>t;t++)if(e[t]===5){let r=t+1,i=0,s=0;do{if(r>=e.length)break;s=e[r++],i=i<<7|127&s}while(128&s);if(i>=2&&5>=i&&e.length>=r+i)return e.slice(r,r+i).slice(0,2)}return}catch(t){return void p.emit("Failed to parse esds data: "+(t instanceof Error?t.message:t+""),"warn")}}async processTimelineAudio(e,t){const r=e.droppedAudio.filter(i=>i.audioFile instanceof File);if(r.length!==0){p.emit(`Loading ${r.length} audio file(s) from timeline...`,"debug");for(const i of r){const s=i.audioFile;try{const a=i.id;p.emit(`Loading audio file: ${i.fileName} (id: ${a})`,"debug");const o=s.type||void 0,n={trimStartMs:i.trimStartMs??0,durationMs:i.durationMs},d=await this.loadAudioFile(s,o,n);t.set(a,d),p.emit(`Successfully loaded audio: ${i.fileName} (${d.numberOfFrames} frames, ${d.sampleRate}Hz, ${d.numberOfChannels} ch)`,"debug")}catch(a){p.emit(`Failed to load audio file ${i.fileName}: ${a instanceof Error?a.message:a+""}`,"error")}}}}async loadAudioFile(e,t,r){const i=e.name.toLowerCase(),s=(t||e.type).toLowerCase();if(s==="audio/wav"||s==="audio/wave"||s==="audio/x-wav"||i.endsWith(".wav")){if(r&&(r.trimStartMs>0||r.durationMs>0&&e.size>1e3*r.durationMs))return await this.loadWAVFileRanged(e,r.trimStartMs,r.durationMs);const o=await e.arrayBuffer();return await this.loadWAVFile(o)}const a=await e.arrayBuffer();if(s==="audio/mpeg"||s==="audio/mp3"||i.endsWith(".mp3"))return await this.loadMP3File(a);if(s==="audio/mp4"||s==="audio/m4a"||s==="audio/x-m4a"||s==="audio/aac"||s==="audio/aacp"||i.endsWith(".m4a")||i.endsWith(".aac"))return await this.loadAACFile(a);if(s==="audio/opus"||s==="audio/ogg"||s==="audio/webm"||i.endsWith(".opus")||i.endsWith(".ogg")||i.endsWith(".webm"))return await this.loadOpusFile(a);throw Error(`Unsupported audio format: ${e.name}. Currently supported formats: MP3, M4A, AAC, WAV, Opus.
Best practices:
- WAV (PCM): Highest quality, no decoding, fastest processing (RECOMMENDED)
- Opus (.opus/.ogg): Excellent quality at low bitrates, great for voice (48kHz native)
- M4A/AAC: High quality, good compression, universal support
- MP3: Universal compatibility, moderate quality, legacy format`)}async loadMP3File(e){const t=xt.parse(e),r=[];let i=0;const s=new AudioDecoder({output(C){i===0&&(i=C.sampleRate,C.sampleRate!==t.sampleRate&&p.emit(`MP3 decoder sample rate mismatch: expected ${t.sampleRate}Hz, got ${C.sampleRate}Hz`,"warn")),r.push(C)},error(C){p.emit("MP3 decode error: "+C.message,"error")}}),a={codec:"mp3",sampleRate:t.sampleRate,numberOfChannels:t.channels};if(!(await AudioDecoder.isConfigSupported(a)).supported)throw Error("MP3 codec not supported by browser");s.configure(a);const o=new Uint8Array(e);let n=0;10>o.length||o[0]!==73||o[1]!==68||o[2]!==51||(n=10+((127&o[6])<<21|(127&o[7])<<14|(127&o[8])<<7|127&o[9]));const d=o.slice(n),l=new EncodedAudioChunk({type:"key",timestamp:0,data:d});if(s.decode(l),await s.flush(),s.close(),r.length===0)throw Error("MP3 decoder produced no output");let c=0;for(const C of r)c+=C.numberOfFrames;const h=r[0].numberOfChannels,m=r[0].sampleRate,u=[];for(let C=0;h>C;C++)u.push(new Float32Array(c));let f=0;for(let C=0;r.length>C;C++){const P=r[C],A=P.numberOfFrames,S=P.format||"f32-planar";if(f+A>c){p.emit("Decoded chunk would overflow buffer, truncating","warn");break}let M=4;S.includes("s16")?M=2:S.includes("s32")&&(M=4);for(let $=0;h>$;$++)try{const F=new ArrayBuffer(A*M);let k;if(P.copyTo(F,{planeIndex:$,frameOffset:0}),S.includes("s16")){const L=new Int16Array(F);k=new Float32Array(A);for(let O=0;A>O;O++)k[O]=L[O]/32768}else if(S.includes("s32")){const L=new Int32Array(F);k=new Float32Array(A);for(let O=0;A>O;O++)k[O]=L[O]/2147483648}else k=new Float32Array(F);u[$].set(k,f)}catch(F){p.emit(`Failed to copy audio chunk at offset ${f}: ${F instanceof Error?F.message:F+""}`,"error"),u[$].fill(0,f,f+A)}f+=A,P.close()}let g=0;for(let C=0;h>C;C++)for(let P=0;c>P;P++){const A=u[C][P];if(isFinite(A))(A>1||-1>A)&&(u[C][P]=Math.max(-1,Math.min(1,A)));else{g++;let S=0;P>0&&isFinite(u[C][P-1])&&(S=u[C][P-1],c-1>P&&isFinite(u[C][P+1])&&(S=(u[C][P-1]+u[C][P+1])/2)),u[C][P]=S}}g>0&&p.emit(`Fixed ${g} invalid (NaN/Infinity) values in decoded MP3 audio using interpolation`,"warn");let E=0;for(let C=0;c>C;C++){let P=!1;for(let A=0;h>A;A++)if(Math.abs(u[A][C])>1e-5){P=!0;break}if(P){E=C;break}}let T=u,b=c;if(E>0&&c>E){T=[],b=c-E;for(let C=0;h>C;C++){const P=u[C].slice(E);for(let A=0;P.length>A;A++){const S=P[A];isFinite(S)?(S>1||-1>S)&&(P[A]=Math.max(-1,Math.min(1,S))):P[A]=0}T.push(P)}}let x=0;const w=Math.min(1e4,b),v=Math.max(1,Math.floor(b/w));for(let C=0;w>C;C++)Math.abs(T[0][Math.min(C*v,b-1)])>1e-5&&x++;if(x===0)throw Error("MP3 decoder produced silent audio after trimming");return{isRawBuffers:!0,sampleRate:m,numberOfChannels:h,numberOfFrames:b,channelBuffers:T,close(){}}}async loadAACFile(e){try{const t=new AudioContext;let r;try{r=await t.decodeAudioData(e.slice(0))}catch(c){throw await t.close(),Error(`Unable to decode audio data. This may be due to: (1) Unsupported AAC profile/codec, (2) Corrupted file, (3) DRM-protected content. Browser error: ${c instanceof Error?c.message:c+""}. Try converting to WAV or MP3 format for best compatibility.`)}const i=r.sampleRate,s=r.numberOfChannels,a=r.length,o=[];for(let c=0;s>c;c++)o.push(r.getChannelData(c));let n=0;const d=Math.min(1e4,a),l=Math.max(1,Math.floor(a/d));for(let c=0;d>c;c++)Math.abs(o[0][Math.min(c*l,a-1)])>1e-5&&n++;if(n===0)throw await t.close(),Error("M4A file decoded to silent audio - all samples are zero");return await t.close(),{isRawBuffers:!0,sampleRate:i,numberOfChannels:s,numberOfFrames:a,channelBuffers:o,close(){}}}catch(t){const r="Failed to decode M4A file: "+(t instanceof Error?t.message:t+"");throw p.emit(r,"error"),Error(r)}}async loadWAVFile(e){const t=new Uint8Array(e),r=new DataView(e);if(String.fromCharCode(t[0],t[1],t[2],t[3])!=="RIFF")throw Error("Invalid WAV file: Missing RIFF header");if(String.fromCharCode(t[8],t[9],t[10],t[11])!=="WAVE")throw Error("Invalid WAV file: Missing WAVE identifier");let i=12,s=0,a=0,o=0,n=0;for(;t.length-8>i;){const u=String.fromCharCode(t[i],t[i+1],t[i+2],t[i+3]),f=r.getUint32(i+4,!0);if(u==="fmt "){if(s=r.getUint16(i+8,!0),a=r.getUint16(i+10,!0),o=r.getUint32(i+12,!0),n=r.getUint16(i+22,!0),s!==1)throw Error(`Unsupported WAV audio format: ${s} (only PCM format 1 is supported)`);i+=8+f;break}i+=8+f}if(o===0)throw Error("Invalid WAV file: fmt chunk not found");let d=0,l=0;for(;t.length-8>i;){const u=String.fromCharCode(t[i],t[i+1],t[i+2],t[i+3]),f=r.getUint32(i+4,!0);if(u==="data"){d=i+8,l=f;break}i+=8+f}if(l===0)throw Error("Invalid WAV file: data chunk not found");const c=n/8,h=Math.floor(l/c/a),m=[];for(let u=0;a>u;u++)m.push(new Float32Array(h));for(let u=0;h>u;u++)for(let f=0;a>f;f++){const g=d+(u*a+f)*c;let E=0;if(n===16)E=r.getInt16(g,!0)/32768;else if(n===24){let T=t[g+2]<<16|t[g+1]<<8|t[g];8388608&T&&(T|=-16777216),E=T/8388608}else{if(n!==32)throw Error("Unsupported bit depth: "+n);E=r.getFloat32(g,!0)}m[f][u]=Math.max(-1,Math.min(1,E))}return{isRawBuffers:!0,sampleRate:o,numberOfChannels:a,numberOfFrames:h,channelBuffers:m,close(){}}}async loadWAVFileRanged(e,t,r){const i=Math.min(e.size,65536),s=await e.slice(0,i).arrayBuffer(),a=new Uint8Array(s),o=new DataView(s);if(String.fromCharCode(a[0],a[1],a[2],a[3])!=="RIFF"||String.fromCharCode(a[8],a[9],a[10],a[11])!=="WAVE"){const $=await e.arrayBuffer();return await this.loadWAVFile($)}let n=12,d=0,l=0,c=0,h=0,m=-1,u=-1;for(;a.length>=n+8;){const $=String.fromCharCode(a[n],a[n+1],a[n+2],a[n+3]),F=o.getUint32(n+4,!0);if($==="fmt ")d=o.getUint16(n+8,!0),l=o.getUint16(n+10,!0),c=o.getUint32(n+12,!0),h=o.getUint16(n+22,!0),n+=8+F;else{if($==="data"){m=n+8,u=F;break}n+=8+F}}if(c===0||d!==1||0>m||0>=u){const $=await e.arrayBuffer();return await this.loadWAVFile($)}const f=h/8,g=l*f,E=Math.floor(u/g)/c*1e3,T=Math.max(0,Math.min(t,E)),b=Math.min(r>0?r:E-T,E-T),x=Math.floor(T/1e3*c),w=Math.max(0,Math.ceil(b/1e3*c)),v=m+x*g,C=v+w*g;p.emit(`Ranged WAV load: trimStart=${T.toFixed(2)}ms, duration=${b.toFixed(2)}ms, bytes=${C-v} (of ${u}), frames=${w}`,"debug");const P=await e.slice(v,C).arrayBuffer(),A=new Uint8Array(P),S=new DataView(P),M=[];for(let $=0;l>$;$++)M.push(new Float32Array(w));for(let $=0;w>$;$++)for(let F=0;l>F;F++){const k=($*l+F)*f;let L=0;if(h===16)L=S.getInt16(k,!0)/32768;else if(h===24){let O=A[k+2]<<16|A[k+1]<<8|A[k];8388608&O&&(O|=-16777216),L=O/8388608}else{if(h!==32){const O=await e.arrayBuffer();return await this.loadWAVFile(O)}L=S.getFloat32(k,!0)}M[F][$]=Math.max(-1,Math.min(1,L))}return{isRawBuffers:!0,sourceStartOffsetMs:T,sampleRate:c,numberOfChannels:l,numberOfFrames:w,channelBuffers:M,close(){}}}async loadOpusFile(e){try{const t=new AudioContext,r=await t.decodeAudioData(e.slice(0)),i=r.sampleRate,s=r.numberOfChannels,a=r.length,o=[];for(let c=0;s>c;c++)o.push(r.getChannelData(c));let n=0;const d=Math.min(1e4,a),l=Math.max(1,Math.floor(a/d));for(let c=0;d>c;c++)Math.abs(o[0][Math.min(c*l,a-1)])>1e-5&&n++;if(n===0)throw Error("Opus/Ogg file decoded to silent audio - all samples are zero");return await t.close(),{isRawBuffers:!0,sampleRate:i,numberOfChannels:s,numberOfFrames:a,channelBuffers:o,close(){}}}catch(t){const r="Failed to decode Opus/Ogg file using Web Audio API: "+(t instanceof Error?t.message:t+"");throw p.emit(r,"error"),Error(r)}}getCodecDescription(){var e;return((e=this.encoder)==null?void 0:e.getCodecDescription())||null}getActualOutputCodec(){return this.actualOutputCodec}getAudioFormat(){return{sampleRate:this.actualOutputSampleRate,channels:this.actualOutputChannels,codec:this.actualOutputCodec}}async close(){this.decoder&&(await this.decoder.close(),this.decoder=null),this.encoder&&(await this.encoder.close(),this.encoder=null),this.mixer&&(this.mixer.clear(),this.mixer=null)}},Ai=class{static async extractAudioAsWAV(e){p.emit("Extracting audio from video...","log");const{demuxer:t,videoFileName:r,trimStartMs:i,durationMs:s}=e,a=await t.getDetails();if(!a.audioCodec)throw Error("Video file has no audio track");if(typeof i=="number"&&typeof s=="number"&&s>0)try{return await this.extractAudioRanged(t,r,a.audioCodec,a.audioSampleRate??48e3,a.audioChannels??2,a.audioCodecPrivate,i,s)}catch(b){p.emit(`Ranged audio extraction failed (${b instanceof Error?b.message:b+""}), falling back to full-file extraction`,"warn")}const o=t.getFile(),n=Math.ceil((a.audioSampleRate??48e3)*(a.audioChannels??2)*4*((a.duration??0)/1e3));if(o.size>15e8||n>5e8)throw Error(`Audio extraction skipped: source ${(o.size/1e9).toFixed(2)} GB, decoded PCM ~${(n/1e6).toFixed(0)} MB exceeds memory budget. Video will play without audio.`);p.emit(`Audio codec: ${a.audioCodec}, ${a.audioSampleRate}Hz, ${a.audioChannels} channels`,"log");const d=await o.arrayBuffer();p.emit("Decoding audio using Web Audio API...","log");const l=new AudioContext,c=await l.decodeAudioData(d),h=c.sampleRate,m=c.numberOfChannels,u=c.duration;p.emit(`Decoded ${c.length} samples (${u.toFixed(2)}s) at ${h}Hz, ${m} channels`,"log");const f=[];for(let b=0;m>b;b++)f.push(c.getChannelData(b));await l.close(),p.emit("Converting to WAV format...","log");const g=this.createWAVBlob(f,h),E=r.replace(/\.[^.]+$/,"")+"-audio.wav",T=new File([g],E,{type:"audio/wav"});return p.emit("Audio extraction complete: "+E,"log"),{file:T,duration:1e3*u,sampleRate:h,channels:m}}static async extractAudioRanged(e,t,r,i,s,a,o,n){const d=o+n;p.emit(`Ranged audio extraction: codec=${r}, window=[${o.toFixed(0)}, ${d.toFixed(0)}]ms`,"log");let l,c=r;if(c==="mp4a"||c==="A_AAC"?c="mp4a.40.2":c==="A_OPUS"?c="opus":c==="A_VORBIS"?c="vorbis":c==="A_MPEG/L3"&&(c="mp3"),c.startsWith("mp4a")&&a){const F=this.extractAudioSpecificConfig(a);if(F){l=F;const k=F[0]>>3&31;1>k||k>5||(c="mp4a.40."+k)}else 2>a.length||a.length>5||(l=a)}const h=await e.getAudioFrames({maxFrames:1/0,startTimestamp:o,endTimestamp:d});if(h.length===0)throw Error("No audio frames found in the requested time window");p.emit(`Ranged extraction: ${h.length} audio frame(s) in window`,"debug");const m=h.map(F=>{let k=F.data;return c.startsWith("mp4a")&&k.length>7&&k[0]===255&&(246&k[1])==240&&(k=k.slice(1&~k[1]?9:7)),{...F,data:k}}),u={codec:c,sampleRate:i,numberOfChannels:s};if(l&&(u.description=l),!(await AudioDecoder.isConfigSupported(u)).supported)throw Error(`WebCodecs AudioDecoder does not support codec=${c}, sampleRate=${i}, channels=${s}`);const f=[];let g=null;const E=new AudioDecoder({output(F){return f.push(F)},error(F){g=Error("AudioDecoder error: "+F.message)}});E.configure(u);for(const F of m){const k=new EncodedAudioChunk({type:F.isKeyFrame===!1?"delta":"key",timestamp:1e3*F.timestamp,duration:1e3*(F.duration??0),data:F.data});try{E.decode(k)}catch(L){throw Error("Failed to enqueue audio chunk: "+(L instanceof Error?L.message:L+""))}}if(await E.flush(),E.close(),g)throw g;if(f.length===0)throw Error("AudioDecoder produced no output for the requested window");const T=f[0],b=T.sampleRate,x=T.numberOfChannels,w=f.reduce((F,k)=>F+k.numberOfFrames,0),v=Math.min(w,Math.floor(n/1e3*b)||w),C=[];for(let F=0;x>F;F++)C.push(new Float32Array(v));let P=0;for(const F of f){if(P>=v){F.close();continue}const k=F.numberOfFrames,L=Math.min(k,v-P),O=F.format||"f32-planar",R=O.includes("s16")?2:(O.includes("s32"),4);for(let U=0;x>U;U++){const W=new ArrayBuffer(k*R);try{F.copyTo(W,{planeIndex:U})}catch{continue}let G;if(O.includes("s16")){const Y=new Int16Array(W);G=new Float32Array(L);for(let K=0;L>K;K++)G[K]=Y[K]/32768}else if(O.includes("s32")){const Y=new Int32Array(W);G=new Float32Array(L);for(let K=0;L>K;K++)G[K]=Y[K]/2147483648}else G=new Float32Array(W).subarray(0,L);C[U].set(G,P)}P+=L,F.close()}const A=this.createWAVBlob(C,b),S=t.replace(/\.[^.]+$/,"")+"-audio.wav",M=new File([A],S,{type:"audio/wav"}),$=P/b;return p.emit(`Ranged audio extraction complete: ${S} (${P} frames, ${$.toFixed(2)}s, ${b}Hz, ${x}ch)`,"log"),{file:M,duration:1e3*$,sampleRate:b,channels:x}}static extractAudioSpecificConfig(e){try{for(let t=0;e.length-3>t;t++)if(e[t]===5){let r=t+1,i=0,s=0;do{if(r>=e.length)break;s=e[r++],i=i<<7|127&s}while(128&s);if(i>=2&&5>=i&&e.length>=r+i)return e.slice(r,r+2)}return}catch{return}}static createWAVBlob(e,t){const r=e.length,i=e[0].length,s=2*r,a=t*s,o=i*s,n=44+o,d=new ArrayBuffer(n),l=new DataView(d),c=new Uint8Array(d);let h=0;this.writeString(c,h,"RIFF"),h+=4,l.setUint32(h,n-8,!0),h+=4,this.writeString(c,h,"WAVE"),h+=4,this.writeString(c,h,"fmt "),h+=4,l.setUint32(h,16,!0),h+=4,l.setUint16(h,1,!0),h+=2,l.setUint16(h,r,!0),h+=2,l.setUint32(h,t,!0),h+=4,l.setUint32(h,a,!0),h+=4,l.setUint16(h,s,!0),h+=2,l.setUint16(h,16,!0),h+=2,this.writeString(c,h,"data"),h+=4,l.setUint32(h,o,!0),h+=4;for(let m=0;i>m;m++)for(let u=0;r>u;u++)l.setInt16(h,Math.round(32767*Math.max(-1,Math.min(1,e[u][m]))),!0),h+=2;return new Blob([d],{type:"audio/wav"})}static writeString(e,t,r){for(let i=0;r.length>i;i++)e[t+i]=r.charCodeAt(i)}},$i=class{static needsSnapToKeyframe(e){return e.trimStartMs>0||e.maxDurationMs>e.durationMs}static async snapToKeyframes(e,t){const r=e.maxDurationMs;if(0>=r)throw Error("Video maxDurationMs required for keyframe snapping");let i=e.trimStartMs,s=e.durationMs,a=!1,o=!1,n=0,d=0;try{const c=i+s,h=Math.max(0,Math.min(i,c)-12e3),m=Math.max(i,c)+12e3,u=(await t.getVideoFrames({startTimestamp:h,endTimestamp:m,onlyKeyframes:!0})).map(g=>g.timestamp).sort((g,E)=>g-E);if(u.length===0)return p.emit("No keyframes found in video - skipping snap","warn"),{trimStartMs:i,durationMs:s,startSnapped:!1,endSnapped:!1,startDelta:0,endDelta:0};if(i>0){const g=u.filter(v=>i>=v).reverse()[0],E=u.find(v=>v>i),T=g!==void 0?i-g:1/0,b=E!==void 0?E-i:1/0;p.emit(`Start trim analysis: trimStart=${i.toFixed(2)}ms, prevKf=${(g==null?void 0:g.toFixed(2))||"none"} (delta=${T.toFixed(2)}ms), nextKf=${(E==null?void 0:E.toFixed(2))||"none"} (delta=${b.toFixed(2)}ms), totalKeyframes=${u.length}`,"debug");const x=T>b?E:g,w=Math.min(T,b);if(x!==void 0&&6e3>w){const v=i,C=x-i;i=x,s-=C,a=!0,n=w,p.emit(`Start trim snap ${v>x?"backward":"forward"}: ${v.toFixed(2)}ms → ${x.toFixed(2)}ms (delta: ${w.toFixed(2)}ms)`,"debug")}}const f=i+s;if(r>f){const g=u.filter(v=>f>=v).reverse()[0],E=u.find(v=>v>f),T=g!==void 0?f-g:1/0,b=E!==void 0?E-f:1/0,x=b>T?g:E,w=Math.min(T,b);x!==void 0&&6e3>w&&(s=x-i,o=!0,d=w,p.emit(`End trim snap ${f>x?"backward":"forward"}: ${f.toFixed(2)}ms → ${x.toFixed(2)}ms (delta: ${w.toFixed(2)}ms)`,"debug"))}}catch(l){p.emit("Keyframe snapping failed: "+(l instanceof Error?l.message:l+""),"error")}return{trimStartMs:i,durationMs:s,startSnapped:a,endSnapped:o,startDelta:n,endDelta:d}}},Ft=class{constructor(e,t=1920,r=1080,i){y(this,"config");y(this,"lines");y(this,"canvasWidth");y(this,"canvasHeight");y(this,"referenceHeight");y(this,"backgroundImage",null);y(this,"backgroundImageLoading",!1);y(this,"onBackgroundImageLoaded",null);this.config=e,this.canvasWidth=t,this.canvasHeight=r,this.referenceHeight=i??r,this.lines=e.text.split(`
`),this.lines.length===0&&(this.lines=[""]),e.backgroundImageFile&&this.loadBackgroundImageFromFile(e.backgroundImageFile)}setOnBackgroundImageLoaded(e){this.onBackgroundImageLoaded=e}loadBackgroundImageFromFile(e){if(this.backgroundImageLoading)return;this.backgroundImageLoading=!0;const t=URL.createObjectURL(e);typeof createImageBitmap<"u"?createImageBitmap(e).then(r=>{var i;this.backgroundImage=r,URL.revokeObjectURL(t),(i=this.onBackgroundImageLoaded)==null||i.call(this)}).catch(()=>{this.loadBackgroundImageViaElement(t)}):this.loadBackgroundImageViaElement(t)}loadBackgroundImageViaElement(e){const t=new Image;t.onload=()=>{var r;this.backgroundImage=t,(r=this.onBackgroundImageLoaded)==null||r.call(this)},t.src=e}async preloadBackgroundImage(){if(this.config.backgroundImageFile&&!this.backgroundImage)try{this.backgroundImage=await createImageBitmap(this.config.backgroundImageFile)}catch{}}renderFrame(e,t){const{backgroundColor:r,textColor:i,font:s,fontSize:a,animation:o,textAlign:n,bold:d,italic:l,strikethrough:c,shadowEnabled:h,shadowOffset:m,shadowColor:u}=this.config,f=this.canvasWidth,g=this.canvasHeight;e.globalAlpha=1,e.globalCompositeOperation="source-over",e.setTransform(1,0,0,1,0,0),e.shadowColor="transparent",e.shadowBlur=0,e.shadowOffsetX=0,e.shadowOffsetY=0,e.clearRect(0,0,e.canvas.width,e.canvas.height),this.backgroundImage?e.drawImage(this.backgroundImage,0,0,f,g):r==="transparent"?e.clearRect(0,0,f,g):(e.fillStyle=r,e.fillRect(0,0,f,g));const E=a??Math.round(.06*this.referenceHeight),T=this.referenceHeight!==g?Math.round(E*(g/this.referenceHeight)):E,b=1.6*T,x=d?"bold":"normal",w=l?"italic":"normal",v=Gt()(s);if(e.font=`${w} ${x} ${T}px ${v}, sans-serif`,e.fillStyle=i,h){const S=m??3;e.shadowColor=u??"#000000",e.shadowBlur=2*S,e.shadowOffsetX=S,e.shadowOffsetY=S}else e.shadowColor="transparent",e.shadowBlur=0,e.shadowOffsetX=0,e.shadowOffsetY=0;const C=n??"center";let P;e.textAlign=C,e.textBaseline="middle",P=C==="left"?.05*f:C==="right"?.95*f:f/2;const A=Math.max(0,Math.min(1,t));o==="none"?this.renderStatic(e,P,f,g,b,T,c):o==="topDown"?this.renderTopDown(e,A,P,f,g,b,c):o==="bottomUp"?this.renderBottomUp(e,A,P,f,g,b,c):o==="fromLeft"?this.renderFromLeft(e,A,P,f,g,b,T,c):o==="fromRight"?this.renderFromRight(e,A,P,f,g,b,T,c):o==="perspectiveCrawl"?this.renderPerspectiveCrawl(e,A,f,g,b,T,c):o==="captionsTop"?this.renderCaptionsAtY(e,A,f,g,1.2*T,T,c):o==="captionsMiddle"?this.renderCaptionsAtY(e,A,f,g,g/2,T,c):o==="captionsBottom"&&this.renderCaptionsAtY(e,A,f,g,g-1.2*T,T,c)}renderStatic(e,t,r,i,s,a,o){const n=this.lines.length,d=(i-n*s)/2+s/2;for(let l=0;n>l;l++){const c=d+l*s;e.fillText(this.lines[l],t,c),o&&this.drawStrikethrough(e,this.lines[l],t,c,a)}}renderTopDown(e,t,r,i,s,a,o){const n=this.lines.length,d=this.config.fontSize??Math.round(.06*s),l=-a/2,c=t*Math.max(2*(n-1)+2*Math.ceil((s+a-l)/a),1);for(let h=0;n>h;h++){const m=2*h;if(m>c)continue;const u=(c-m)/2,f=Math.floor(u),g=l+(f+Math.min(1,u-f))*a;g>s+a||-a>g||(e.globalAlpha=Math.min(1,(c-m)/.5),e.fillText(this.lines[h],r,g),o&&this.drawStrikethrough(e,this.lines[h],r,g,d))}e.globalAlpha=1}renderBottomUp(e,t,r,i,s,a,o){const n=this.lines.length,d=this.config.fontSize??Math.round(.06*s),l=s+a/2,c=t*Math.max(2*(n-1)+2*Math.ceil((l+a)/a),1);for(let h=0;n>h;h++){const m=2*h;if(m>c)continue;const u=(c-m)/2,f=Math.floor(u),g=l-(f+Math.min(1,u-f))*a;g>s+a||-a>g||(e.globalAlpha=Math.min(1,(c-m)/.5),e.fillText(this.lines[h],r,g),o&&this.drawStrikethrough(e,this.lines[h],r,g,d))}e.globalAlpha=1}renderFromLeft(e,t,r,i,s,a,o,n){this.renderFromSide(e,t,r,i,s,a,o,n,"left")}renderFromRight(e,t,r,i,s,a,o,n){this.renderFromSide(e,t,r,i,s,a,o,n,"right")}renderFromSide(e,t,r,i,s,a,o,n,d){const l=this.lines.length;if(l===0)return;const c=s/2,h=i/2,m=1/l,u=Math.min(Math.floor(t/m),l-1),f=(t-u*m)/m,g=this.lines[u];if(g.trim()==="")return;let E,T;const b=d==="left"?.6*-i:.6*i;if(.2>f){const w=1-Math.pow(1-f/.2,3);T=b*(1-w),E=w}else .75>f?(T=0,E=1):(T=0,E=1-(f-.75)/.25);e.globalAlpha=Math.max(0,Math.min(1,E));const x=e.textAlign;e.textAlign="center",e.fillText(g,h+T,c),n&&this.drawStrikethrough(e,g,h+T,c,o),e.textAlign=x,e.globalAlpha=1}renderPerspectiveCrawl(e,t,r,i,s,a,o){const n=this.lines.length;if(n===0)return;const d=r/2,l=t*(n+6)*s,c=.15*i,h=1.1*i,m=h-c,u=e.textAlign;e.textAlign="center";for(let f=0;n>f;f++){const g=h+f*s-l;if(g>i+s||c-s>g)continue;const E=g-c,T=Math.max(0,Math.min(1,E/m)),b=Math.pow(T,.8);if(.01>b)continue;e.globalAlpha=b;const x=a*T;if(2>x)continue;e.font=`${this.config.italic?"italic":"normal"} ${this.config.bold?"bold":"normal"} ${x}px ${this.config.font}, sans-serif`;const w=c+.5*E+s*T*.5;e.fillText(this.lines[f],d,w),o&&this.drawStrikethrough(e,this.lines[f],d,w,x)}e.globalAlpha=1,e.textAlign=u,e.font=`${this.config.italic?"italic":"normal"} ${this.config.bold?"bold":"normal"} ${a}px ${this.config.font}, sans-serif`}renderCaptionsAtY(e,t,r,i,s,a,o){if(this.lines.length===0)return;const n=this.lines.map(u=>u.trim()===""?"      ":u).join("   ");if(n.trim()==="")return;const d=e.measureText(n).width,l=r+d,c=this.isRTLText(n),h=Math.round(c?t*l-d:r-t*l),m=e.textAlign;e.textAlign="left",e.fillText(n,h,s),o&&this.drawStrikethrough(e,n,h,s,a),e.textAlign=m}isRTLText(e){return/[\u0591-\u07FF\u200F\u202B\u202E\uFB1D-\uFDFD\uFE70-\uFEFC]/.test(e)}drawStrikethrough(e,t,r,i,s){const a=e.measureText(t),o=Math.max(1,.05*s);let n;e.save(),e.strokeStyle=this.config.textColor,e.lineWidth=o,n=e.textAlign==="center"?r-a.width/2:e.textAlign==="right"?r-a.width:r,e.beginPath(),e.moveTo(n,i),e.lineTo(n+a.width,i),e.stroke(),e.restore()}renderFrameAtTime(e,t,r){this.renderFrame(e,r>0?t/r:0)}generateThumbnail(e,t,r=.5){const i=document.createElement("canvas");i.width=e,i.height=t;const s=i.getContext("2d");if(!s)return"";const a=this.canvasWidth,o=this.canvasHeight;return this.canvasWidth=e,this.canvasHeight=t,this.renderFrame(s,r),this.canvasWidth=a,this.canvasHeight=o,i.toDataURL("image/jpeg",.8)}},Pi=class{constructor(e,t){y(this,"muxer");y(this,"options");y(this,"demuxerCache",new Map);y(this,"audioProcessor",null);y(this,"frameProcessor",null);y(this,"decoderEngines",new Map);y(this,"overlayDecoderEngines",new Map);y(this,"overlayDecoderServices",new Map);y(this,"currentSegmentIndex",0);this.muxer=e,this.options=t}computeBaseGuidSet(){const e=this.options.videoSegments.filter(i=>!i.isTitle&&i.isOverlayFullscreen!==!1).slice().sort((i,s)=>i.startTimeMs!==s.startTimeMs?i.startTimeMs-s.startTimeMs:i.zIndex-s.zIndex),t=new Set;let r=-1/0;for(const i of e)r>i.startTimeMs||(t.add(i.videoGuid),r=i.startTimeMs+i.durationMs);return t}isOverlaySegment(e){return!(e.isTitle||e.isOverlayFullscreen!==!1&&this.computeBaseGuidSet().has(e.videoGuid))}isBaseSegment(e){return!this.isOverlaySegment(e)}getOverlaySegmentsInRange(e,t){return this.options.videoSegments.filter(r=>this.isOverlaySegment(r)&&t>r.startTimeMs&&r.startTimeMs+r.durationMs>e).sort((r,i)=>r.zIndex-i.zIndex)}getOverlayEndTimestamps(e){const t=e.startTimeMs+e.durationMs,r=this.getOverlaySegmentsInRange(e.startTimeMs,t).filter(a=>a.videoGuid!==e.videoGuid),i=this.options.videoSegments.filter(a=>a.isTitle&&t>a.startTimeMs&&a.startTimeMs+a.durationMs>e.startTimeMs),s=[];for(const a of[...r,...i]){const o=a.startTimeMs+a.durationMs;o>e.startTimeMs&&t>o&&s.push(o)}return s}async createVideoOverlayProvider(e){var o,n;const t=e.startTimeMs+e.durationMs,r=this.getOverlaySegmentsInRange(e.startTimeMs,t).filter(d=>d.videoGuid!==e.videoGuid),i=this.options.videoSegments.filter(d=>d.isTitle&&t>d.startTimeMs&&d.startTimeMs+d.durationMs>e.startTimeMs);if(r.length===0&&i.length===0)return null;r.length>0&&p.emit(`Found ${r.length} overlay segment(s) for base segment ${e.videoGuid}`,"debug"),i.length>0&&p.emit(`Found ${i.length} title overlay(s) for base segment ${e.videoGuid}`,"debug");const s=new Map;for(const d of r){const l=`overlay-${d.videoSource.name}-${d.videoSource.size}`;let c=this.overlayDecoderEngines.get(l);if(!c){const x=await this.getDemuxerForSource(d.videoSource),w=await x.getDetails();c=new ut({videoSourceName:d.videoSource.name,videoSourceSize:d.videoSource.size,demuxer:x,videoCodec:w.videoCodec||"V_VP8",videoCodecPrivate:w.videoCodecPrivate,width:w.videoWidth||this.options.width,height:w.videoHeight||this.options.height}),await c.initialize(),this.overlayDecoderEngines.set(l,c)}const h=d.trimStartMs,m=d.trimStartMs+d.durationMs*(d.speed??1),u=c.getKeyframeTimestampBefore(h),f=Math.min(u,h);await c.seekToTimestamp(f);const g=[],E=c.getCurrentRawFrame(),T=c.getCurrentTimestamp();for(E&&T>=f&&m>T&&g.push(E);await c.moveNext()&&c.getCurrentTimestamp()<m;){const x=c.getCurrentRawFrame();x&&g.push(x)}if(p.emit(`Overlay ${d.videoGuid}: extracted ${g.length} raw frames (source ${h.toFixed(0)}ms - ${m.toFixed(0)}ms)`,"debug"),g.length===0)continue;let b=this.overlayDecoderServices.get(l);if(!b){const x=await this.getDemuxerForSource(d.videoSource),w=await x.getDetails(),v=w.videoCodec||"V_VP8",C=he(v,w.videoCodecPrivate);b=new Ze({matroskaId:v,webCodecsCodec:C,width:w.videoWidth||this.options.width,height:w.videoHeight||this.options.height,codecPrivate:w.videoCodecPrivate,codecType:x.codecType}),this.overlayDecoderServices.set(l,b)}try{const x=await b.decodeVideoFrames(g),w=new Map;for(const v of x)w.set(v.timestamp,v.bitmap);s.set(d.videoGuid,w),p.emit(`Overlay ${d.videoGuid}: batch decoded ${x.length} frames (timestamps ${(o=x[0])==null?void 0:o.timestamp.toFixed(0)}ms - ${(n=x[x.length-1])==null?void 0:n.timestamp.toFixed(0)}ms)`,"debug")}catch(x){p.emit(`Failed to batch decode overlay ${d.videoGuid}: ${x instanceof Error?x.message:x+""}`,"error")}}const a=new Map;for(const d of i){if(!d.titleConfig)continue;const l=new Ft(d.titleConfig,this.options.width,this.options.height);await l.preloadBackgroundImage(),a.set(d.videoGuid,{renderer:l,segment:d}),p.emit(`Title overlay ${d.videoGuid}: renderer ready (${d.startTimeMs.toFixed(0)}ms - ${(d.startTimeMs+d.durationMs).toFixed(0)}ms)`,"debug")}return async d=>{const l=[];for(const c of r){if(c.startTimeMs>d||d>=c.startTimeMs+c.durationMs)continue;const h=s.get(c.videoGuid);if(!h||h.size===0)continue;const m=c.trimStartMs+(d-c.startTimeMs)*(c.speed??1);let u=-1,f=1/0;for(const w of h.keys()){const v=Math.abs(w-m);f>v&&(f=v,u=w)}if(0>u||f>200)continue;const g=h.get(u);if(!g)continue;if(g.width===0||g.height===0){p.emit(`Overlay bitmap at ${u.toFixed(0)}ms is invalid (${g.width}x${g.height})`,"error");continue}const E=await createImageBitmap(g),T=this.computeBaseGuidSet(),b=this.options.videoSegments.some(w=>w.videoGuid!==c.videoGuid&&d>=w.startTimeMs&&w.startTimeMs+w.durationMs>d&&(T.has(w.videoGuid)||w.isTitle)),x=c.isOverlayFullscreen===!0||!b;l.push({bitmap:E,x:x?0:c.overlayX??25,y:x?0:c.overlayY??25,width:x?100:c.overlayWidth??50,height:x?100:c.overlayHeight??50,isFullscreen:x,filterCss:c.filterCss})}for(const[,{renderer:c,segment:h}]of a){if(h.startTimeMs>d||d>=h.startTimeMs+h.durationMs)continue;const m=d-h.startTimeMs,u=new OffscreenCanvas(this.options.width,this.options.height),f=u.getContext("2d");if(!f)continue;c.renderFrameAtTime(f,m,h.durationMs);const g=u.transferToImageBitmap();l.push({bitmap:g,x:0,y:0,width:100,height:100,isFullscreen:!0})}return l}}checkAborted(){var e;if((e=this.options.abortSignal)!=null&&e.aborted)throw new DOMException("Export cancelled","AbortError")}async getDemuxerForSource(e){const t=`${e.name}-${e.size}`;if(!this.demuxerCache.has(t)){const r=await(i=>{const s=i.name.toLowerCase(),a=i.type.toLowerCase();if(a.includes("mp4")||s.endsWith(".mp4")||s.endsWith(".m4v"))return new tt(i);if(a.includes("quicktime")||a.includes("mov")||s.endsWith(".mov")||s.endsWith(".qt"))return new Bt(i);if(a.includes("webm")||s.endsWith(".webm"))return new Te(i);if(a.includes("matroska")||a.includes("mkv")||s.endsWith(".mkv")||s.endsWith(".mka")||s.endsWith(".mks"))return new It(i);if(a.includes("avi")||a.includes("msvideo")||s.endsWith(".avi"))throw Error(`AVI format is not currently supported.

AVI uses a different container format (RIFF) that requires a separate demuxer implementation.

Recommendation: Convert to MP4 using:
• HandBrake (free, cross-platform)
• FFmpeg: ffmpeg -i input.avi -c:v libx264 -c:a aac output.mp4
• Online converter: cloudconvert.com`);return new Te(i)})(e);this.demuxerCache.set(t,r)}return this.demuxerCache.get(t)}async getDecoderEngineForSource(e){const t=`${e.name}-${e.size}`;if(!this.decoderEngines.has(t)){const r=await this.getDemuxerForSource(e),i=await r.getDetails(),s=new ut({videoSourceName:e.name,videoSourceSize:e.size,demuxer:r,videoCodec:i.videoCodec||"V_VP8",videoCodecPrivate:i.videoCodecPrivate,width:i.videoWidth||this.options.width,height:i.videoHeight||this.options.height});await s.initialize(),this.decoderEngines.set(t,s)}return this.decoderEngines.get(t)}async snapSegmentToKeyframes(e){if(e.trimStartMs===0)return e;const t=await this.getDemuxerForSource(e.videoSource),r=await t.getDetails(),i={guid:e.videoGuid,type:"video",fileAssetGuid:"",startTimeMs:e.startTimeMs,durationMs:e.durationMs,trimStartMs:e.trimStartMs,maxDurationMs:r.duration,zIndex:e.zIndex,speed:e.speed??1},s=await $i.snapToKeyframes(i,t);return{...e,trimStartMs:s.trimStartMs,durationMs:s.durationMs}}async canPassthrough(e,t){if(this.options.videoSegments.length!==1||e.isTitle)return!1;const r=e.startTimeMs+e.durationMs,i=(o,n)=>r>o&&o+(n===-1?e.durationMs:n)>e.startTimeMs;if(this.options.mediaItems.some(o=>o.type==="image"?i(o.startTimeMs,o.durationMs):!(o.type!=="video"&&o.type!=="title"||!o.items)&&o.items.some(n=>(n.type==="transition"||n.type==="frame")&&i(n.startTimeMs,n.durationMs)))||e.startTimeMs>0&&this.options.mediaItems.some(o=>o.type==="image"&&e.startTimeMs>o.startTimeMs&&o.startTimeMs+(o.durationMs===-1?e.durationMs:o.durationMs)>0)||e.filterCss||e.trimStartMs>0||(e.speed??1)!==1||e.isReversed)return!1;const s=await this.getDemuxerForSource(e.videoSource),a=await s.getDetails();return this.options.width===(a.videoWidth||0)&&this.options.height===(a.videoHeight||0)&&(!a.videoRotation||a.videoRotation===0)&&We(a.videoCodec||"V_VP8")===We(t||this.options.outputCodec)}async extractRawFramesForPassthrough(e){const t=await this.getDemuxerForSource(e.videoSource),r=e.trimStartMs+e.durationMs,i=await t.getVideoFrames({maxFrames:1/0,startTimestamp:e.trimStartMs,endTimestamp:r}),s=e.trimStartMs+e.durationMs;let a=0;const o=[];for(const l of i)if(a>=e.trimStartMs&&s>a&&o.push({frame:l,dts:a}),a+=l.duration||0,a>=s)break;if(p.emit(`Passthrough: Extracted ${o.length} raw frames (DTS filter, accDtsMs=${a.toFixed(1)}ms, segmentEnd=${s.toFixed(1)}ms)`,"debug"),o.length===0)return[];const n=o[0].frame.timestamp??0,d=s+1e4;return o.map(({frame:l,dts:c})=>{const h=l.timestamp-n,m=h>d?c-e.trimStartMs:h;return{...l,timestamp:m,trackNumber:1}})}async export(){var e,t,r,i,s,a;try{p.emit(`Starting export: ${this.options.videoSegments.length} video segments`,"debug");const o=this.detectOutputFormat();p.emit(`Output format: ${o.containerFormat}, codec: ${o.targetCodec}, reason: ${o.reason}`,"debug"),p.emit("Browser: "+navigator.userAgent,"debug");const n=this.options.videoSegments[0],d=this.options.videoSegments.find(S=>!S.isTitle);if(this.options.videoSegments.length===1&&d){const S=await this.getDemuxerForSource(d.videoSource),M=await S.getDetails(),$=(t=(e=n.videoSource.name.match(/\.([^.]+)$/))==null?void 0:e[1])==null?void 0:t.toLowerCase(),F=$==="webm"||$==="mkv",k=F&&o.containerFormat==="webm"||($==="mp4"||$==="mov"||$==="qt")&&o.containerFormat==="mp4";if(M.videoCodec&&k){M.videoCodec==="V_MPEGH/ISO/HEVC"||M.videoCodec==="V_MPEG-H/ISO/HEVC"||We(M.videoCodec)==="h265"?p.emit(`Single segment: H.265 source detected (${M.videoCodec}), keeping target H.264 (H.265 passthrough not playable in browser)`,"debug"):(o.targetCodec=M.videoCodec,p.emit(`Single segment: Detected actual source codec (${M.videoCodec}) for passthrough check`,"debug"));const L=M.videoCodec.startsWith("avc1")||M.videoCodec==="V_MPEG4/ISO/AVC",O=M.videoCodec==="V_MPEGH/ISO/HEVC"||M.videoCodec==="V_MPEG-H/ISO/HEVC";if((L||O)&&o.containerFormat==="webm"){const R=O?"H.265":"H.264";p.emit(`Single segment: ${R} codec detected in ${$} file. WebM cannot contain ${R} - forcing MP4 output`,"debug"),o.containerFormat="mp4",o.reason=`single ${$} with ${R} (WebM incompatible → MP4)`}}else k||p.emit(`Single segment: Container conversion (${F?"WebM":"MP4"}→${o.containerFormat}), keeping target codec ${o.targetCodec}`,"debug")}const l=!(!n||n.isTitle)&&await this.canPassthrough(n,o.targetCodec),c=!(await qt()).licensed&&!l;c&&p.emit("Unlicensed mode: drawing text watermark on transcoded export","warn"),l||(o.targetCodec==="V_MPEGH/ISO/HEVC"||o.targetCodec==="V_MPEG-H/ISO/HEVC")&&(p.emit("H.265 source requires transcoding: H.265 encoding not supported, falling back to H.264 output","debug"),o.targetCodec="V_MPEG4/ISO/AVC",o.containerFormat="mp4");const h=this.options.audioTracks.length>0?85:100;if(!l){const S=this.options.videoSegments.find($=>!$.isTitle),M=Math.max(5e5,Math.round(this.options.width*this.options.height/2073600*4e6));if(S){const $=await this.getDemuxerForSource(S.videoSource),F=await $.getDetails(),k=F.videoCodec||"V_VP8";for(let L=0;this.options.videoSegments.length>L;L++){const O=this.options.videoSegments[L];if(O.isTitle||O===S)continue;const R=await this.getDemuxerForSource(O.videoSource),U=(await R.getDetails()).videoCodec||"V_VP8";U!==k&&p.emit(`WARNING: Segment ${L+1} has different source codec (${U}) than segment 1 (${k}). Multi-codec export may produce incorrect output. Consider transcoding all sources to same codec first.`,"debug")}this.frameProcessor=new St({videoCodec:k,videoCodecPrivate:F.videoCodecPrivate,videoWidth:this.options.width,videoHeight:this.options.height,sourceWidth:F.videoWidth||this.options.width,sourceHeight:F.videoHeight||this.options.height,sourceRotation:F.videoRotation||0,frameRate:F.videoFrameRate||30,bitrate:M,quality:"quality",needsSnapToKeyFrame:!0,demuxer:$,targetCodec:o.targetCodec})}else p.emit("No video segments found — creating encoder-only FrameProcessor for title/image content","debug"),this.frameProcessor=new St({videoCodec:o.targetCodec,videoWidth:this.options.width,videoHeight:this.options.height,sourceWidth:this.options.width,sourceHeight:this.options.height,sourceRotation:0,frameRate:30,bitrate:M,quality:"quality",needsSnapToKeyFrame:!1,targetCodec:o.targetCodec});await this.frameProcessor.initialize({mediaItems:this.options.mediaItems,videoDuration:this.calculateTotalDuration(),videoWidth:this.options.width,videoHeight:this.options.height,getFileForItem:this.options.getFileForItem,watermarkEnabled:!l&&(this.options.watermarkEnabled??!1),unlicensedWatermark:c,onProgress:$=>{var O,R;const F=this.options.videoSegments.length,k=h/F,L=Math.round(this.currentSegmentIndex*k+$.percentage*k/100);(R=(O=this.options).onProgress)==null||R.call(O,{percentage:L,currentSegment:this.currentSegmentIndex+1,totalSegments:F,frameProcessed:$.frameProcessed,totalFrames:$.totalFrames})}}),this.options.abortSignal&&(this.frameProcessor.abortSignal=this.options.abortSignal)}let m=!1;l&&await this.getDemuxerForSource(n.videoSource),p.emit("Initializing audio processor...","log"),await this.initializeAudioProcessor(o.targetCodec);const u=[];if(!l&&this.frameProcessor&&n&&n.startTimeMs>0&&this.options.mediaItems.some(S=>S.type==="image"&&n.startTimeMs>S.startTimeMs)){const S=this.options.videoSegments.find(F=>!F.isTitle);let M=30;S&&(M=(await(await this.getDemuxerForSource(S.videoSource)).getDetails()).videoFrameRate||30),this.frameProcessor.setTimestampOffset(0);const $=await this.generateGapFrames(0,n.startTimeMs,M);if(u.push(...$),p.emit(`Pre-gap: Generated ${$.length} black frames for 0ms - ${n.startTimeMs.toFixed(2)}ms`,"debug"),!m&&$.length>0){const F=this.frameProcessor.getEncoderCodec(),k=this.frameProcessor.getAvcCBox();k&&(p.emit(`Captured avcC from encoder after pre-gap frames (${F}, ${k.byteLength} bytes)`,"debug"),this.muxer.setVideoCodec(F,k),m=!0)}}if(this.options.videoSegments.length===0&&this.frameProcessor){const S=this.calculateTotalDuration();if(S>0){p.emit(`No video segments — generating ${S.toFixed(0)}ms of frames for overlay content`,"debug"),this.frameProcessor.setTimestampOffset(0);const M=this.options.audioTracks.length>0?85:100,$=await this.generateGapFrames(0,S,30,F=>{var k,L;(L=(k=this.options).onProgress)==null||L.call(k,{percentage:Math.round(F*M/100),currentSegment:1,totalSegments:1,frameProcessed:Math.round(F/100*(S/(1e3/30))),totalFrames:Math.ceil(S/(1e3/30))})});if(u.push(...$),!m&&$.length>0){const F=this.frameProcessor.getEncoderCodec(),k=this.frameProcessor.getAvcCBox();k&&(this.muxer.setVideoCodec(F,k),m=!0)}}}let f=null;const g=[];for(const S of this.options.videoSegments){if(this.isBaseSegment(S)||S.isTitle){g.push(S);continue}const M=S.startTimeMs,$=S.startTimeMs+S.durationMs,F=this.options.videoSegments.filter(R=>!R.isTitle&&this.isBaseSegment(R)&&$>R.startTimeMs&&R.startTimeMs+R.durationMs>M).sort((R,U)=>R.startTimeMs-U.startTimeMs),k=[];let L=M;for(const R of F){const U=Math.max(R.startTimeMs,M),W=Math.min(R.startTimeMs+R.durationMs,$);U>L&&k.push({start:L,end:U}),L=Math.max(L,W)}if($>L&&k.push({start:L,end:$}),k.length===0){p.emit(`Skipping overlay ${S.videoSource.name} (entirely covered by base)`,"debug");continue}const O=S.speed??1;for(const R of k){const U=R.start-M;g.push({...S,startTimeMs:R.start,trimStartMs:S.trimStartMs+U*O,durationMs:R.end-R.start})}}g.sort((S,M)=>S.startTimeMs-M.startTimeMs);for(let S=0;g.length>S;S++){this.checkAborted();let M=g[S];const $=!this.isBaseSegment(M)&&!M.isTitle,F=M.startTimeMs,k=$?M.startTimeMs:-1,L=$?M.startTimeMs+M.durationMs:-1;if(this.currentSegmentIndex=S,p.emit(`Processing segment ${S+1}/${g.length}: ${M.isTitle?"Title":M.videoSource.name}`,"log"),p.emit(`  Timeline: startTime=${M.startTimeMs.toFixed(2)}ms, duration=${M.durationMs.toFixed(2)}ms`,"debug"),p.emit(`  Source: trimStartMs=${M.trimStartMs.toFixed(2)}ms, endMs=${(M.trimStartMs+M.durationMs*(M.speed??1)).toFixed(2)}ms, speed=${M.speed??1}`,"debug"),M.isTitle){const U=M.startTimeMs,W=M.startTimeMs+M.durationMs;let G=W,Y=U;for(const N of this.options.videoSegments){if(N.isTitle)continue;const H=N.startTimeMs,_=N.startTimeMs+N.durationMs;W>H&&_>U&&(G=Math.min(G,Math.max(H,U)),Y=Math.max(Y,Math.min(_,W)))}if(U>=G&&Y>=W){p.emit(`Skipping title segment ${S+1}: fully covered by video (${U.toFixed(0)}ms - ${W.toFixed(0)}ms)`,"debug");continue}if(Y>U&&W>Y){const N=Y;p.emit(`Title segment ${S+1}: video covers up to ${Y.toFixed(0)}ms, rendering ${N.toFixed(0)}ms - ${W.toFixed(0)}ms`,"debug"),M={...M,startTimeMs:N,durationMs:W-N,originalTitleStartMs:U,originalTitleDurationMs:W-U}}else G>U&&W>G&&(p.emit(`Title segment ${S+1}: video starts at ${G.toFixed(0)}ms, rendering ${U.toFixed(0)}ms - ${G.toFixed(0)}ms`,"debug"),M={...M,durationMs:G-U});p.emit("Title segment: Generating rendered frames","debug");let K=30;const B=this.options.videoSegments.find(N=>!N.isTitle);B&&(K=(await(await this.getDemuxerForSource(B.videoSource)).getDetails()).videoFrameRate||30),this.frameProcessor.setTimestampOffset(M.startTimeMs);const D=this.options.audioTracks.length>0?85:100,I=this.options.videoSegments.length,z=await this.generateTitleFrames(M,K,N=>{var j,Q;const H=D/I,_=Math.round(S*H+N*H/100);(Q=(j=this.options).onProgress)==null||Q.call(j,{percentage:_,currentSegment:S+1,totalSegments:I,frameProcessed:0,totalFrames:0})});if(u.push(...z),!m&&z.length>0){const N=this.frameProcessor.getEncoderCodec(),H=this.frameProcessor.getAvcCBox();H&&(p.emit(`Captured avcC from encoder after title frames (${N}, ${H.byteLength} bytes)`,"debug"),this.muxer.setVideoCodec(N,H),m=!0)}}else if(l){p.emit("Passthrough mode: Extracting raw frames (no transcoding)","debug");const U=await this.extractRawFramesForPassthrough(M);u.push(...U),p.emit(`Passthrough extracted ${U.length} frames`,"debug")}else{const U=M.trimStartMs,W=M.durationMs;if($){const V=(await this.getDecoderEngineForSource(M.videoSource)).getKeyframeTimestampBefore(M.trimStartMs);if(M.trimStartMs>V){const q=M.trimStartMs-V,X=q/(M.speed??1);p.emit(`  Clipped overlay: extending trimStart from ${M.trimStartMs.toFixed(2)}ms back to keyframe at ${V.toFixed(2)}ms (+${q.toFixed(2)}ms for decoder)`,"debug"),M={...M,trimStartMs:V,startTimeMs:M.startTimeMs-X,durationMs:M.durationMs+X}}}else M=await this.snapSegmentToKeyframes(M);const G=M.trimStartMs-U,Y=M.durationMs-W;G===0&&Y===0||p.emit(`  Video snap deltas: trim ${G.toFixed(2)}ms, duration ${Y.toFixed(2)}ms`,"debug");for(const V of this.options.audioTracks)if(V.isVideoAudio&&500>Math.abs(V.startTimeMs-F)&&200>Math.abs(V.trimStartMs-U)){const q=V.trimStartMs,X=V.durationMs,se=V.startTimeMs;V.trimStartMs+=G,V.durationMs+=Y,V.startTimeMs=F,p.emit(`  Adjusted audio '${V.fileName}': startTime ${se.toFixed(2)}ms → ${V.startTimeMs.toFixed(2)}ms, trim ${q.toFixed(2)}ms → ${V.trimStartMs.toFixed(2)}ms, duration ${X.toFixed(2)}ms → ${V.durationMs.toFixed(2)}ms`,"debug");break}const K=await this.getDemuxerForSource(M.videoSource),B=await K.getDetails(),D=B.videoCodec||"V_VP8",I=D.toLowerCase().includes("avc")||D.toLowerCase().includes("hevc"),z=`${M.videoSource.name}-${M.videoSource.size}`;f!==z&&(f!==null&&(p.emit(`Source changed from ${f} to ${z} - reinitializing decoder`,"debug"),await this.frameProcessor.reinitializeDecoder(D,B.videoCodecPrivate,K)),f=z);const N=B.tracks.find(V=>V.type==="video"),H=1e3/((N==null?void 0:N.videoFrameRate)||25),_=[],j=M.speed??1,Q=M.trimStartMs+M.durationMs*j,ie=await this.getDecoderEngineForSource(M.videoSource);let ee=M.trimStartMs;if(!$&&M.trimStartMs>0){const V=ie.getKeyframeTimestampBefore(M.trimStartMs);ee>V&&(p.emit(`  Seek-target keyframe realign: ${ee.toFixed(2)}ms → ${V.toFixed(2)}ms`,"debug"),ee=V)}await ie.seekToTimestamp(ee);const re=ie.getCurrentRawFrame(),fe=ie.getCurrentTimestamp();for(re&&!re.isKeyFrame&&p.emit(`  WARNING: First frame at ${fe.toFixed(2)}ms is NOT a keyframe (seek target ${ee.toFixed(2)}ms). Decoder may produce pixelation.`,"warn"),re&&fe>=ee&&Q>fe&&_.push(re);await ie.moveNext()&&ie.getCurrentTimestamp()<Q;){const V=ie.getCurrentRawFrame();V&&_.push(V)}const we=_.map((V,q)=>{const X=M.startTimeMs+(V.timestamp-M.trimStartMs)/j;let se=H/j;if(!I&&_.length-1>q){const me=_[q+1].timestamp-V.timestamp;me>0&&(se=me/j)}return{...V,timestamp:X,originalTimestamp:V.timestamp,duration:se}});if(we.length>0){const V=we[0],q=we[we.length-1];p.emit(`  Frame timestamps transformed: source [${V.originalTimestamp.toFixed(2)}ms - ${q.originalTimestamp.toFixed(2)}ms] -> timeline [${V.timestamp.toFixed(2)}ms - ${q.timestamp.toFixed(2)}ms]`,"debug")}if(!this.frameProcessor)throw Error("FrameProcessor not initialized");this.frameProcessor.setCurrentSegmentGuid(M.videoGuid),this.frameProcessor.setCurrentFilterCss(M.filterCss??""),this.frameProcessor.setReversed(M.isReversed??!1);const Rt=await this.createVideoOverlayProvider(M);this.frameProcessor.setVideoOverlayProvider(Rt),this.frameProcessor.setVideoOverlayEndTimestamps(this.getOverlayEndTimestamps(M)),$&&k>=0&&this.frameProcessor.setExplicitTranscodeTimestampOffset(k);const it=await this.frameProcessor.processFrames(we,!0);this.checkAborted(),this.frameProcessor.setVideoOverlayProvider(null),this.frameProcessor.setVideoOverlayEndTimestamps([]),this.frameProcessor.setExplicitTranscodeTimestampOffset(null);const pe=it.frames,rt=it.timestampOffset;if(!m){const V=this.frameProcessor.getEncoderCodec(),q=this.frameProcessor.getAvcCBox();q&&(p.emit(`Captured avcC from shared encoder after segment 1 (${V}, ${q.byteLength} bytes)`,"debug"),this.muxer.setVideoCodec(V,q),m=!0)}const be=rt-M.startTimeMs;if(be>16){p.emit(`  GOP windowing: first keyframe at ${rt.toFixed(2)}ms (${be>0?"+":""}${be.toFixed(2)}ms from intended ${M.startTimeMs.toFixed(2)}ms)`,"debug");for(const V of this.options.audioTracks)if(V.isVideoAudio&&500>Math.abs(V.startTimeMs-F)){const q=V.trimStartMs,X=V.startTimeMs;V.trimStartMs+=be,V.startTimeMs+=be,p.emit(`  GOP windowing audio adjustment '${V.fileName}': startTime ${X.toFixed(2)}ms → ${V.startTimeMs.toFixed(2)}ms, trim ${q.toFixed(2)}ms → ${V.trimStartMs.toFixed(2)}ms`,"debug");break}}let ye=1/0;const zt=F+W;for(let V=S+1;g.length>V;V++){const q=g[V];if(this.isBaseSegment(q)&&(!q.isTitle||q.startTimeMs>=zt)){ye=q.startTimeMs;break}}0>L||(ye=Math.min(ye,L));let st=-1/0;0>k||(st=k);let ve=0;for(let V=0;pe.length>V;V++){const q=pe[V],X={...q,timestamp:F+q.timestamp,trackNumber:1};st>X.timestamp?ve++:ye>X.timestamp?(3>V&&p.emit(`  Frame ${V}: encodedFrame.ts=${q.timestamp.toFixed(2)}ms, originalStartTimeMs=${F.toFixed(2)}ms, final=${X.timestamp.toFixed(2)}ms`,"debug"),u.push(X)):ve++}if(ve>0&&p.emit(`  Clipped ${ve} frames that overlapped with next segment (clip at ${ye.toFixed(2)}ms)`,"debug"),pe.length>0){const V=pe[pe.length-1],q=V.timestamp+(V.duration||0);if(p.emit(`Segment ${S+1} complete: ${pe.length-ve} frames, duration: ${q.toFixed(2)}ms, timeline position: ${F.toFixed(2)}ms`,"debug"),g.length-1>S){const X=g[S+1],se=F+q,me=X.startTimeMs-se;if(p.emit(`  Checking for gap: currentSegmentEnd=${se.toFixed(2)}ms, nextSegment.startTimeMs=${X.startTimeMs.toFixed(2)}ms, gap=${me.toFixed(2)}ms`,"debug"),me>0)if(this.options.mediaItems.some(J=>J.type==="image"&&X.startTimeMs>J.startTimeMs&&J.startTimeMs+J.durationMs>se)&&this.frameProcessor){let J=30;if(M.isTitle){const ze=this.options.videoSegments.find(nt=>!nt.isTitle);ze&&(J=(await(await this.getDemuxerForSource(ze.videoSource)).getDetails()).videoFrameRate||30)}else J=(await(await this.getDemuxerForSource(M.videoSource)).getDetails()).videoFrameRate||30;this.frameProcessor.setTimestampOffset(se);const ot=await this.generateGapFrames(se,X.startTimeMs,J);u.push(...ot),p.emit(`  Gap with overlays: generated ${ot.length} black frames for ${se.toFixed(2)}ms - ${X.startTimeMs.toFixed(2)}ms`,"debug")}else{const J=u[u.length-1];p.emit(`  BEFORE extension - lastFrame: timestamp=${J.timestamp.toFixed(2)}ms, duration=${(J.duration||0).toFixed(2)}ms`,"debug"),J.duration=(J.duration||0)+me,p.emit(`  AFTER extension - lastFrame: timestamp=${J.timestamp.toFixed(2)}ms, duration=${J.duration.toFixed(2)}ms (extended by ${me.toFixed(2)}ms)`,"debug")}else p.emit(`  No gap detected (gapSize=${me.toFixed(2)}ms)`,"debug")}}const at=pe.length-ve;p.emit(`Segment ${S+1} complete: added ${at} frames to allFrames (indices ${u.length-at} to ${u.length-1})`,"debug")}const O=`${M.videoSource.name}-${M.videoSource.size}`;let R=!1;for(let U=S+1;g.length>U;U++){const W=g[U];if(`${W.videoSource.name}-${W.videoSource.size}`===O){R=!0;break}}!R&&this.decoderEngines.has(O)&&(await this.decoderEngines.get(O).close(),this.decoderEngines.delete(O),p.emit(`Closed FrameDecoderManager for ${M.videoSource.name} (no more segments from this source)`,"debug"))}l||u.sort((S,M)=>S.timestamp-M.timestamp);let E,T,b=0;if(u.length>0){const S=u[u.length-1];b=S.timestamp+(S.duration||0)}if(u.length>0){let S=b;for(const F of this.options.mediaItems){if(F.type==="audio"||F.type==="video")continue;const k=F.startTimeMs+F.durationMs;k>S&&(S=k)}for(const F of this.options.audioTracks)if(F.startTimeMs!==void 0&&F.durationMs!==void 0){const k=F.startTimeMs+F.durationMs;k>S&&(S=k)}const M=this.calculateTotalDuration();S>1.1*M&&(p.emit(`Gap extension: clamping content end from ${S.toFixed(2)}ms to export timeline ${M.toFixed(2)}ms`,"debug"),S=Math.max(b,M));const $=S-b;if($>0){if(!l&&this.frameProcessor&&this.options.mediaItems.some(F=>F.type==="image"&&S>F.startTimeMs&&F.startTimeMs+F.durationMs>b)){const F=this.options.videoSegments.find(O=>!O.isTitle);let k=30;F&&(k=(await(await this.getDemuxerForSource(F.videoSource)).getDetails()).videoFrameRate||30),this.frameProcessor.setTimestampOffset(b);const L=await this.generateGapFrames(b,S,k);u.push(...L),p.emit(`End-gap with overlays: generated ${L.length} black frames for ${b.toFixed(2)}ms - ${S.toFixed(2)}ms`,"debug")}else{const F=u[u.length-1];F.duration=(F.duration||0)+$,p.emit(`End-gap extension: video ends at ${b.toFixed(2)}ms, content extends to ${S.toFixed(2)}ms, extending last frame by ${$.toFixed(2)}ms`,"debug")}b=S}}if(l&&!m&&n){const S=await this.getDemuxerForSource(n.videoSource),M=await S.getDetails();E=M.videoCodec||"V_VP8",T=M.videoCodecPrivate,p.emit(`Passthrough: Using source codec (${E})`,"debug")}let x=[];if(this.audioProcessor){p.emit("Processing audio tracks...","log");const S=await this.processAudio(b);p.emit(`Audio processing complete: ${S.length} audio frames`,"debug");const M=this.audioProcessor.isPassthroughMode();if(M&&l?(x=(await(await this.getDemuxerForSource(n.videoSource)).getAudioFrames({maxFrames:1/0,endTimestamp:b})).filter(F=>b>F.timestamp).map(F=>({data:F.data,timestamp:F.timestamp,duration:F.duration||0,isKeyFrame:!0,trackNumber:2,compositionOffset:0})),p.emit(`Audio passthrough: Using ${x.length} frames (filtered to ${b.toFixed(0)}ms)`,"debug")):x=S,M){const $=this.audioProcessor.getSourceCodecInfo();if($){let F=$.codec;F==="mp4a"||F.startsWith("mp4a.")?F="A_AAC":F==="opus"&&(F="A_OPUS"),p.emit(`Audio passthrough: Using source codec (${F}, ${$.sampleRate}Hz, ${$.channels}ch)`,"debug"),(i=(r=this.muxer).setAudioCodec)==null||i.call(r,F,$.codecPrivate,$.sampleRate,$.channels)}else p.emit("Warning: Audio passthrough mode but no source codec info available","warn")}else{const $=this.audioProcessor.getActualOutputCodec()||this.getAudioCodecForVideoCodec(o.targetCodec),F=this.audioProcessor.getCodecDescription();let k="A_OPUS";$==="aac"?k="A_AAC":$==="opus"&&(k="A_OPUS");const L=this.audioProcessor.getAudioFormat().sampleRate;p.emit(`Audio re-encoded: Using encoder codec (${k}, ${L}Hz, 2ch)${F?`, codecPrivate=${F.byteLength} bytes`:""}`,"debug"),(a=(s=this.muxer).setAudioCodec)==null||a.call(s,k,F||void 0,L,2)}}else p.emit("No audio processor - skipping audio","warn");const w=this.muxer,v=u.map(S=>({...S,trackNumber:1})),C=x.map(S=>({...S,trackNumber:2}));p.emit(`Muxing ${v.length} video frames + ${C.length} audio frames`,"debug");const P=[...v,...C];if(v.length>0){p.emit("Frames being passed to muxer - First 3 video frames:","debug");for(let S=0;Math.min(3,v.length)>S;S++){const M=v[S];p.emit(`  Frame ${S}: ts=${M.timestamp.toFixed(2)}ms, duration=${(M.duration||0).toFixed(2)}ms, size=${M.data.byteLength} bytes`,"debug")}p.emit("Frames being passed to muxer - Last 3 video frames:","debug");for(let S=Math.max(0,v.length-3);v.length>S;S++){const M=v[S];p.emit(`  Frame ${S}: ts=${M.timestamp.toFixed(2)}ms, duration=${(M.duration||0).toFixed(2)}ms, size=${M.data.byteLength} bytes`,"debug")}}if(C.length>0){p.emit("Audio frames being passed to muxer - First 5 audio frames:","debug");for(let S=0;Math.min(5,C.length)>S;S++){const M=C[S];p.emit(`  Audio ${S}: ts=${M.timestamp.toFixed(2)}ms, duration=${(M.duration||0).toFixed(2)}ms`,"debug")}}w.addFrames(P),E&&!m&&(this.muxer.setVideoCodec(E,T),m=!0),p.emit("Mixing audio and video...","log");const A=w.generateVideo();return p.emit(`Generating output video... (${Math.round(A.size/1024/1024)} MB)`,"log"),A}finally{await this.close()}}detectOutputFormat(){return Je(this.options.videoSegments,this.options.mediaItems)}async initializeAudioProcessor(e){const t=this.getAudioCodecForVideoCodec(e),r=[];for(const o of this.options.audioTracks)if(o.audioFile&&!o.isVideoAudio)try{const{sampleRate:n}=await qe.detectActualSampleRate(o.audioFile);r.push(n)}catch(n){p.emit(`Failed to detect sample rate for ${o.fileName}: ${n}`,"warn"),r.push(48e3)}const i=this.demuxerCache.size>0?Array.from(this.demuxerCache.values())[0]:null;if(i)try{const o=await i.getDetails();o.audioSampleRate&&r.push(o.audioSampleRate)}catch{}const s=r.length>0?Math.max(...r):48e3,a=this.demuxerCache.size>0?Array.from(this.demuxerCache.values())[0]:null;if(a){const o=await a.getDetails(),n=o.tracks.find(d=>d.type==="audio");this.audioProcessor=new qe({demuxer:a,sourceAudioCodec:n==null?void 0:n.codec,sourceAudioCodecPrivate:o.audioCodecPrivate,sourceAudioSampleRate:o.audioSampleRate,sourceAudioChannels:o.audioChannels,outputSampleRate:s,outputChannels:2,outputCodec:t,outputBitrate:192e3})}else this.audioProcessor=new qe({outputSampleRate:s,outputChannels:2,outputCodec:t,outputBitrate:192e3})}getAudioCodecForVideoCodec(e){const t=e.toLowerCase();return t.includes("vp8")||t.includes("vp9")||t.includes("v_vp")?"opus":(t.includes("avc")||t.includes("h264")||t.includes("h.264")||t.includes("hevc"),"aac")}async processAudio(e){if(!this.audioProcessor)return[];const t=e>0?e:this.calculateTotalDuration();return p.emit(`Audio processing duration: ${t.toFixed(2)}ms (actual video duration after keyframe snapping)`,"debug"),await this.audioProcessor.initialize({mediaItems:this.options.mediaItems,droppedAudio:this.options.audioTracks,videoDurationMs:t,maxDurationMs:t,sourceAudioVolume:100,muteSourceAudio:!1}),p.emit(`[VideoExporter] About to call processAudio with ${this.options.audioTracks.length} audio tracks:`,"debug"),this.options.audioTracks.forEach((r,i)=>{p.emit(`  Track ${i}: startTimeMs=${r.startTimeMs.toFixed(2)}, trimStartMs=${r.trimStartMs.toFixed(2)}, durationMs=${r.durationMs.toFixed(2)}, isVideoAudio=${r.isVideoAudio}`,"debug")}),(await this.audioProcessor.processAudio({mediaItems:this.options.mediaItems,droppedAudio:this.options.audioTracks,videoDurationMs:t,maxDurationMs:t,sourceAudioVolume:100,muteSourceAudio:!1,onProgress:r=>{var s,a;const i=Math.round(85+15*r.percentage/100);(a=(s=this.options).onProgress)==null||a.call(s,{percentage:i,currentSegment:this.options.videoSegments.length,totalSegments:this.options.videoSegments.length,frameProcessed:r.samplesProcessed,totalFrames:r.totalSamples})}})).map(r=>({data:r.data,timestamp:r.timestamp/1e3,duration:r.duration/1e3,isKeyFrame:r.type==="key",trackNumber:2,compositionOffset:0}))}async generateGapFrames(e,t,r,i){if(!this.frameProcessor)throw Error("FrameProcessor not initialized for gap frame generation");const s=1e3/r,a=[];let o=e;p.emit(`Generating gap frames: ${e.toFixed(2)}ms - ${t.toFixed(2)}ms (${Math.ceil((t-e)/s)} frames at ${r}fps)`,"debug"),this.frameProcessor.setCurrentSegmentGuid(""),this.frameProcessor.setCurrentFilterCss("");let n=0;for(;t>o;){const d=n%(2*r)==0,l=Math.min(s,t-o),c=await this.frameProcessor.processBlackFrame(o,l,d);c.data.byteLength>0&&a.push({data:c.data,timestamp:o,duration:l,isKeyFrame:c.isKeyFrame,trackNumber:1}),o+=s,n++,i&&i(Math.min(100,(o-e)/(t-e)*100))}return p.emit(`Gap frames generated: ${a.length} frames`,"debug"),a}async generateTitleFrames(e,t,r){if(!this.frameProcessor)throw Error("FrameProcessor not initialized for title frame generation");if(!e.titleConfig)throw Error("Title segment missing titleConfig");const i=1e3/t,s=[],a=this.options.videoSegments.find(f=>!f.isTitle);let o=1080;if(a)try{const f=await this.getDemuxerForSource(a.videoSource),g=await f.getDetails(),E=g.videoRotation??0;o=g.videoDisplayHeight||(E===90||E===270?g.videoWidth||this.options.width:g.videoHeight||this.options.height)}catch{}const n=new Ft(e.titleConfig,this.options.width,this.options.height,o);await n.preloadBackgroundImage();const d=new OffscreenCanvas(this.options.width,this.options.height).getContext("2d");if(!d)throw Error("Failed to get canvas 2D context for title frame");this.frameProcessor.setCurrentSegmentGuid(""),this.frameProcessor.setCurrentFilterCss(""),await this.frameProcessor.resetEncoderForCleanGop();let l=0,c=e.startTimeMs;const h=e.startTimeMs+e.durationMs,m=e.originalTitleStartMs??e.startTimeMs,u=e.originalTitleDurationMs??e.durationMs;for(p.emit(`Generating title frames: ${e.startTimeMs.toFixed(2)}ms - ${h.toFixed(2)}ms (${Math.ceil(e.durationMs/i)} frames at ${t}fps)`,"debug");h>c;){this.checkAborted();const f=(c-m)/u,g=this.frameProcessor.getSegmentRevealScale(c);if(g!==void 0&&1>g&&g>=0){const x=new OffscreenCanvas(this.options.width,this.options.height),w=x.getContext("2d");if(!w)throw Error("Failed to get temp 2D context for title scale");if(n.renderFrame(w,f),d.fillStyle="#000000",d.fillRect(0,0,this.options.width,this.options.height),g>0){d.save();const v=this.options.width/2,C=this.options.height/2;d.translate(v,C),d.scale(g,g),d.translate(-v,-C),d.drawImage(x,0,0),d.restore()}}else n.renderFrame(d,f);const E=l%(2*t)==0,T=Math.min(i,h-c),b=await this.frameProcessor.processTitleFrame(d,c,T,E);b.data.byteLength>0&&s.push({data:b.data,timestamp:c,duration:T,isKeyFrame:b.isKeyFrame,trackNumber:1}),c+=i,l++,r&&r(Math.min(100,(c-e.startTimeMs)/e.durationMs*100))}return p.emit(`Title frames generated: ${s.length} frames`,"debug"),s}calculateTotalDuration(){const e=[0];for(const t of this.options.videoSegments)e.push(t.startTimeMs+t.durationMs);for(const t of this.options.audioTracks)t.startTimeMs!==void 0&&t.durationMs!==void 0&&e.push(t.startTimeMs+t.durationMs);for(const t of this.options.mediaItems)t.type!=="audio"&&t.type!=="video"&&e.push(t.startTimeMs+t.durationMs);return Math.max(...e)}async close(){this.demuxerCache.clear();for(const e of this.decoderEngines.values())await e.close();this.decoderEngines.clear();for(const e of this.overlayDecoderEngines.values())await e.close();this.overlayDecoderEngines.clear();for(const e of this.overlayDecoderServices.values())await e.close();this.overlayDecoderServices.clear(),this.audioProcessor&&await this.audioProcessor.close(),this.frameProcessor&&await this.frameProcessor.close()}},ki={BlackAndWhite:"grayscale(100%)",Sepia:"sepia(100%)",Brightness:"brightness(1.3)",Contrast:"contrast(1.5)",Saturate:"saturate(2.0)",Invert:"invert(100%)",HueRotate:"hue-rotate(180deg)",Vintage:"contrast(0.9) saturate(0.7) brightness(1.1) sepia(0.3)",CoolTone:"sepia(0.2) saturate(1.4) hue-rotate(180deg)",WarmTone:"sepia(0.3) saturate(1.3) brightness(1.05)",HighContrastBW:"grayscale(100%) contrast(1.6)",Dreamy:"blur(1px) brightness(1.15) saturate(1.3)"},Di={Red:330,Green:90,Blue:195},Ii=50,ne=class Qe{constructor(t=""){y(this,"projectName");y(this,"assets");y(this,"media");y(this,"listeners");this.projectName=t,this.assets=[],this.media=[],this.listeners=new Set}subscribe(t){return this.listeners.add(t),()=>{this.listeners.delete(t)}}emit(t){for(const r of this.listeners)try{r(t)}catch{}}getAllAssets(){return[...this.assets]}getAsset(t){return this.assets.find(r=>r.guid===t)}getAssetForMediaItem(t){if(t.type!=="title")return this.assets.find(r=>r.guid===t.fileAssetGuid)}getVideoAsset(t){const r=this.assets.find(i=>i.guid===t);return(r==null?void 0:r.type)==="video"?r:void 0}getFileForMediaItem(t){var i;const r=this.findByGuid(t);if(r&&r.type!=="title")return(i=this.getAsset(r.fileAssetGuid))==null?void 0:i.file}getVideoDetails(t){const r=this.getVideoAsset(t);if(r)return hi(r)}addAsset(t){return t.guid||(t.guid=te()),this.assets.push(t),t.guid}removeAsset(t){this.assets=this.assets.filter(r=>r.guid!==t)}updateAsset(t,r){const i=this.assets.find(s=>s.guid===t);i&&Object.assign(i,r)}updateVideoAssetDetails(t,r){const i=this.getVideoAsset(t);if(!i)return;const s=mt(i.guid,i.fileName,i.fileSize,i.mimeType,r,i.file);i.tracks=s.tracks,i.details=s.details,i.codec=s.codec,i.maxDurationMs=s.maxDurationMs,i.size=s.size}getAll(){return[...this.media]}getVideoMedia(){return this.media.filter(t=>t.type==="video")}getAudioItems(){return this.media.filter(t=>t.type==="audio")}getImageItems(){return this.media.filter(t=>t.type==="image")}getTitleItems(){return this.media.filter(t=>t.type==="title")}findByGuid(t){return this.media.find(r=>r.guid===t)}findByGuidDeep(t){for(const r of this.media){if(r.guid===t)return r;if(r.type==="video"&&r.items){const i=r.items.find(s=>s.guid===t);if(i)return i}}}findByGroupId(t){return this.getVideoMedia().filter(r=>r.groupId===t)}findByFileName(t){const r=this.assets.find(i=>i.fileName===t);if(r)return this.media.find(i=>i.type!=="title"&&i.fileAssetGuid===r.guid)}filterMedia(t){return this.media.filter(t)}someMedia(t){return this.media.some(t)}countMedia(t){return this.media.filter(t).length}get mediaCount(){return this.media.length}forEachMedia(t){this.media.forEach(t)}getMediaItemFileName(t){if(t.type==="title")return t.titleConfig.text||"Title";const r=this.getAsset(t.fileAssetGuid);return(r==null?void 0:r.fileName)??""}updateMedia(t,r){const i=this.media.find(s=>s.guid===t);i&&(Object.assign(i,r),this.emit({kind:"media-updated",guid:t,fileName:this.getMediaItemFileName(i)}))}updateMediaDeep(t,r){const i=this.media.find(s=>s.guid===t);if(i)return Object.assign(i,r),void this.emit({kind:"media-updated",guid:t,fileName:this.getMediaItemFileName(i)});for(const s of this.media)if(s.type==="video"&&s.items){const a=s.items.find(o=>o.guid===t);if(a)return Object.assign(a,r),void this.emit({kind:"media-updated",guid:t,fileName:""})}}pushMedia(t){return this.media.push(t),this.emit({kind:"media-added",guid:t.guid,fileName:this.getMediaItemFileName(t)}),t.guid}removeFromTimeline(t){const r=this.media.find(i=>i.guid===t);r&&(this.media=this.media.filter(i=>i.guid!==t),this.emit({kind:"media-removed",guid:t,fileName:this.getMediaItemFileName(r)}))}removeWhere(t){const r=this.media.filter(t);this.media=this.media.filter(i=>!t(i));for(const i of r)this.emit({kind:"media-removed",guid:i.guid,fileName:this.getMediaItemFileName(i)})}computeAutoZIndex(t,r,i){const s=t+r;return i.some(a=>s>a.startTimeMs&&a.startTimeMs+a.durationMs>t)?Math.max(0,...i.map(a=>a.zIndex))+1:0}addVideoMedia(t,r,i,s,a,o,n){let d=this.assets.find(h=>h.fileName===t&&h.type==="video");d?o&&!d.file&&(d.file=o):(d=mt(te(),t,r,n??(o==null?void 0:o.type)??"video/mp4",a,o),this.assets.push(d));const l=te(),c=this.computeAutoZIndex(i,s,this.getVideoMedia());return this.media.push({guid:l,type:"video",fileAssetGuid:d.guid,startTimeMs:i,durationMs:s,maxDurationMs:s,trimStartMs:0,speed:1,zIndex:c,videoAudioVolume:100}),this.emit({kind:"media-added",guid:l,fileName:t}),l}addTitleMedia(t,r,i,s){const a=te(),o=this.media.filter(d=>d.type==="video"||d.type==="title"),n=this.computeAutoZIndex(r,i,o);return this.media.push({guid:a,type:"title",startTimeMs:r,durationMs:i,zIndex:n,titleConfig:s}),this.emit({kind:"media-added",guid:a,fileName:t}),a}addImageMedia(t,r,i,s,a,o,n,d,l,c,h,m){let u=this.assets.find(g=>g.fileName===t&&g.type==="image");if(u)u.file||(u.file=i);else{const g={guid:te(),fileName:t,fileSize:r,type:"image",mimeType:h??i.type??"image/png",size:{width:0,height:0},file:i};this.assets.push(g),u=g}const f=te();return this.media.push({guid:f,type:"image",fileAssetGuid:u.guid,startTimeMs:s,durationMs:a,zIndex:c,x:o,y:n,width:d,height:l,effectType:m}),this.emit({kind:"media-added",guid:f,fileName:t}),f}addAudioMedia(t,r,i,s,a,o,n,d,l,c,h){let m=this.assets.find(f=>f.fileName===t&&f.type==="audio");if(m)m.file||(m.file=i);else{const f={guid:te(),fileName:t,fileSize:r,type:"audio",mimeType:l??i.type??"audio/wav",size:{width:0,height:0},maxDurationMs:o,codec:"",file:i,prompt:h};this.assets.push(f),m=f}const u=te();return this.media.push({guid:u,type:"audio",fileAssetGuid:m.guid,startTimeMs:s,durationMs:a,maxDurationMs:o,trimStartMs:0,volume:n,zIndex:d,amplitude:c}),this.emit({kind:"media-added",guid:u,fileName:t}),u}attachVideoAudio(t,r){var s;const i=this.media.find(a=>a.type==="video"&&a.guid===t);return i?(s=i.items)!=null&&s.some(a=>a.type==="audio")?null:(i.items||(i.items=[]),i.items.push(r),r.guid):null}removeMedia(t,r=!1){const i=this.media.find(s=>s.guid===t);if(i){if(i.type==="video"&&i.items&&i.items.length>0)for(const a of i.items)this.emit({kind:"media-removed",guid:a.guid,fileName:""});const s=i.type!=="title"?i.fileAssetGuid:void 0;return this.media=this.media.filter(a=>a.guid!==t),this.emit({kind:"media-removed",guid:t,fileName:this.getMediaItemFileName(i)}),void(r&&s&&(this.media.some(a=>a.type!=="title"&&a.fileAssetGuid===s)||this.removeAsset(s)))}for(const s of this.getVideoMedia())if(s.items&&s.items.length>0&&s.items.find(a=>a.guid===t))return s.items=s.items.filter(a=>a.guid!==t),void this.emit({kind:"media-removed",guid:t,fileName:""})}findVideoAtTime(t){const r=this.getVideoMedia().filter(i=>t>=i.startTimeMs&&i.startTimeMs+i.durationMs>t);return r.length===0?null:r.reduce((i,s)=>s.zIndex>i.zIndex?s:i)}addTransition(t,r,i){const s=this.findVideoAtTime(r);if(!s)return null;let a;if(a=si(t)?s.startTimeMs:Math.max(s.startTimeMs,s.startTimeMs+s.durationMs-i),s.items&&s.items.find(d=>d.type==="transition"&&d.transitionType===t))return null;const o=te(),n={guid:o,type:"transition",transitionType:t,startTimeMs:a,durationMs:i,zIndex:999999};return s.items||(s.items=[]),s.items.push(n),this.emit({kind:"media-added",guid:o,fileName:"Transition: "+t}),o}getAllTransitions(){const t=[];for(const r of this.getVideoMedia())if(r.items)for(const i of r.items)i.type==="transition"&&t.push({...i,parentVideoGuid:r.guid});for(const r of this.getTitleItems())if(r.items)for(const i of r.items)i.type==="transition"&&t.push({...i,parentVideoGuid:r.guid});return t}addFrame(t,r,i){const s=this.findVideoAtTime(r);if(!s)return null;const a=s.startTimeMs;if(s.items){const d=s.items.findIndex(l=>l.type==="frame");if(d!==-1){const l=te();return s.items[d]={guid:l,type:"frame",frameId:t,startTimeMs:a,durationMs:i,zIndex:999998},this.emit({kind:"media-added",guid:l,fileName:`Frame: ${t} (replaced)`}),l}}const o=te(),n={guid:o,type:"frame",frameId:t,startTimeMs:a,durationMs:i,zIndex:999998};return s.items||(s.items=[]),s.items.push(n),this.emit({kind:"media-added",guid:o,fileName:"Frame: "+t}),o}removeFrame(t){const r=this.media.find(s=>s.type==="video"&&s.guid===t);if(!r||!r.items)return;const i=r.items.filter(s=>s.type==="frame");r.items=r.items.filter(s=>s.type!=="frame");for(const s of i)this.emit({kind:"media-removed",guid:s.guid,fileName:""})}addBleep(t,r,i,s,a){const o=this.media.find(l=>l.guid===t);if(!o||o.type!=="video"&&o.type!=="audio")return null;const n=a??te(),d={guid:n,type:"bleep",bleepKind:r,startTimeMs:Math.max(0,i),durationMs:Math.max(50,s),zIndex:999990};return o.items||(o.items=[]),o.items.push(d),this.emit({kind:"media-added",guid:n,fileName:"Bleep: "+r}),n}removeBleep(t,r){const i=this.media.find(a=>a.guid===t);if(!i||i.type!=="video"&&i.type!=="audio"||!i.items)return;const s=i.items.length;i.items=i.items.filter(a=>!(a.type==="bleep"&&a.guid===r)),i.items.length!==s&&this.emit({kind:"media-removed",guid:r,fileName:""})}updateBleepDuration(t,r,i){const s=this.media.find(o=>o.guid===t);if(!s||s.type!=="video"&&s.type!=="audio"||!s.items)return;const a=s.items.find(o=>o.type==="bleep"&&o.guid===r);a&&(a.durationMs=Math.max(50,Math.min(3e4,i)))}getBleeps(t){const r=this.media.find(i=>i.guid===t);return!r||r.type!=="video"&&r.type!=="audio"?[]:r.items?r.items.filter(i=>i.type==="bleep"):[]}getAllBleeps(){const t=[];for(const r of this.media)if((r.type==="video"||r.type==="audio")&&r.items)for(const i of r.items)i.type==="bleep"&&t.push({...i,parentGuid:r.guid});return t}getAllFrames(){const t=[];for(const r of this.getVideoMedia())if(r.items)for(const i of r.items)i.type==="frame"&&t.push({...i,parentVideoGuid:r.guid});return t}clear(){const t=[...this.media];this.media=[],this.assets=[];for(const r of t)this.emit({kind:"media-removed",guid:r.guid,fileName:this.getMediaItemFileName(r)})}buildVideoSegmentsForExport(){const t=this.getVideoMedia().filter(i=>{const s=this.getAsset(i.fileAssetGuid);return(s==null?void 0:s.file)!==void 0}),r=this.getTitleItems();return[...t.map(i=>{const s=this.getAsset(i.fileAssetGuid);return{videoGuid:i.guid,startTimeMs:i.startTimeMs,trimStartMs:i.trimStartMs,durationMs:i.durationMs,videoSource:s.file,zIndex:i.zIndex,filterCss:ni(i.filters),speed:i.speed,isReversed:i.isReversed,overlayX:i.overlayX,overlayY:i.overlayY,overlayWidth:i.overlayWidth,overlayHeight:i.overlayHeight,isOverlayFullscreen:i.isOverlayFullscreen}}),...r.map(i=>({videoGuid:i.guid,startTimeMs:i.startTimeMs,trimStartMs:0,durationMs:i.durationMs,videoSource:new File([],""),zIndex:i.zIndex,filterCss:"",speed:1,isTitle:!0,titleConfig:i.titleConfig}))].sort((i,s)=>i.startTimeMs-s.startTimeMs)}buildAudioTracksForExport(){var r,i,s;const t=[];for(const a of this.getVideoMedia()){const o=(r=a.items)==null?void 0:r.find(n=>n.type==="audio");o&&t.push({id:o.guid,fileName:o.fileName,startTimeMs:o.startTimeMs,durationMs:Math.min(o.durationMs,a.durationMs),volume:o.volume??100,zIndex:o.zIndex,trimStartMs:o.trimStartMs,speed:a.speed,isVideoAudio:!0,isReversed:a.isReversed,amplitude:o.amplitude,maxDurationMs:o.maxDurationMs,audioFile:o.file,bleeps:(i=a.items)==null?void 0:i.filter(n=>n.type==="bleep")})}for(const a of this.getAudioItems()){const o=this.getAsset(a.fileAssetGuid);t.push({id:a.guid,fileName:(o==null?void 0:o.fileName)??"",startTimeMs:a.startTimeMs,durationMs:a.durationMs,volume:a.volume,zIndex:a.zIndex,trimStartMs:a.trimStartMs,speed:a.speed??1,isVideoAudio:a.isVideoAudio,amplitude:a.amplitude,maxDurationMs:a.maxDurationMs,audioFile:o==null?void 0:o.file,bleeps:(s=a.items)==null?void 0:s.filter(n=>n.type==="bleep")})}return t}toJSON(){const t=this.assets.map(i=>{const s={...i};if(delete s.file,s.type==="video"){const a=s;a.details=(o=>{const n={...o};return n.codecPrivate instanceof Uint8Array&&(n.codecPrivate64=xe(n.codecPrivate),delete n.codecPrivate),n.audioCodecPrivate instanceof Uint8Array&&(n.audioCodecPrivate64=xe(n.audioCodecPrivate),delete n.audioCodecPrivate),n.audioCodecState instanceof Uint8Array&&(n.audioCodecState64=xe(n.audioCodecState),delete n.audioCodecState),n})(a.details),a.tracks=a.tracks.map(di)}return s}),r=this.media.map(i=>{const s={...i};return delete s.demuxer,delete s.file,delete s.cachedAllVideoFrames,s.type==="video"&&s.items&&(s.items=s.items.filter(a=>a.type!=="audio")),s.type==="title"&&s.titleConfig&&(s.titleConfig={...s.titleConfig},delete s.titleConfig.backgroundImageFile),s});return{projectName:this.projectName,assets:t,media:r}}static fromJSON(t){const r=new Qe(t.projectName);r.assets=(t.assets||[]).map(i=>({...i})),r.media=(t.media||[]).map(i=>({...i}));for(const i of r.assets)if(i.type==="video"){const s=i;li(s.details),ci(s.tracks)}for(const i of r.media)i.type==="video"&&i.items&&(i.items=i.items.filter(s=>s.type!=="audio"));return r.emit({kind:"project-loaded"}),r}static async fromProjectFile(t){try{const r=await t.text(),i=JSON.parse(r);return Qe.fromJSON(i)}catch(r){throw Error("Failed to parse project file: "+(r instanceof Error?r.message:"Failed to load project file"))}}};function de(){const e=document.createElement("div");e.className="debug-panel",e.style.display="none";const t=document.createElement("div");t.className="debug-panel-header",t.textContent="Library debug log",e.appendChild(t);const r=document.createElement("div");r.className="debug-panel-list",e.appendChild(r);let i=null;function s(a,o){const n=document.createElement("div");n.className=`debug-line debug-${o}`;const d=new Date().toLocaleTimeString();n.textContent=`[${d}] ${o.toUpperCase()} — ${a}`,r.appendChild(n),r.scrollTop=r.scrollHeight}return{element:e,start(){this.clear(),e.style.display="flex",i=p.onMessage(a=>{s(a.text,a.type)})},stop(){i&&(i(),i=null)},clear(){r.innerHTML=""}}}function ae(){const e=document.createElement("div");e.className="status",e.style.display="none";const t=document.createElement("div");t.className="status-text",e.appendChild(t);const r=document.createElement("div");r.className="status-progress",r.style.display="none";const i=document.createElement("div");i.className="status-progress-fill",r.appendChild(i),e.appendChild(r);function s(){e.style.display="block",e.classList.remove("error")}return{element:e,setStatus(a){s(),t.textContent=a,r.style.display="none"},setProgress(a,o){s();const n=Math.max(0,Math.min(100,Math.round(a)));r.style.display="block",i.style.width=`${n}%`,t.textContent=o?`${o} — ${n}%`:`Exporting… ${n}%`},setError(a){e.style.display="block",e.classList.add("error"),t.textContent=a,r.style.display="none"},hide(){e.style.display="none",e.classList.remove("error"),r.style.display="none",i.style.width="0%",t.textContent=""}}}function Lt(e){const t=e.name.toLowerCase(),r=e.type.toLowerCase();return r.includes("mp4")||t.endsWith(".mp4")||t.endsWith(".m4v")?new tt(e):r.includes("quicktime")||t.endsWith(".mov")||t.endsWith(".qt")?new Bt(e):r.includes("webm")||t.endsWith(".webm")?new Te(e):r.includes("matroska")||t.endsWith(".mkv")?new It(e):new Te(e)}async function ue(e){return Lt(e).getDetails()}async function le(e,t){await Bi(e);const r=e.buildVideoSegmentsForExport(),i=e.buildAudioTracksForExport(),s=e.getAll();if(r.length===0)throw new Error("No video segments to export.");const a=e.getVideoMedia()[0],o=e.getAsset(a.fileAssetGuid),n=e.getVideoDetails(o.guid),d=n.videoWidth??1280,l=n.videoHeight??720,c=s.reduce((f,g)=>Math.max(f,g.startTimeMs+g.durationMs),0),h=Je(r,s);let m;return h.containerFormat==="webm"?m=new ui({width:d,height:l,duration:c,videoCodec:h.targetCodec}):m=new fi({width:d,height:l,duration:c,videoCodec:h.targetCodec}),new Pi(m,{videoSegments:r,audioTracks:i,mediaItems:s,getFileForItem:f=>e.getFileForMediaItem(f.guid),width:d,height:l,outputCodec:h.targetCodec,onProgress:f=>{t==null||t({percentage:f.percentage,currentSegment:f.currentSegment,totalSegments:f.totalSegments})}}).export()}async function Bi(e){var t;for(const r of e.getVideoMedia()){if((t=r.items)!=null&&t.some(s=>s.type==="audio"))continue;const i=e.getAsset(r.fileAssetGuid);if(i!=null&&i.file)try{const s=Lt(i.file);if(!(await s.getDetails()).audioCodec)continue;const o=await Ai.extractAudioAsWAV({demuxer:s,videoFileName:i.fileName});e.attachVideoAudio(r.guid,{guid:crypto.randomUUID(),type:"audio",fileName:o.file.name,fileSize:o.file.size,startTimeMs:r.startTimeMs,durationMs:Math.min(o.duration,r.durationMs),trimStartMs:r.trimStartMs??0,maxDurationMs:o.duration,volume:r.videoAudioVolume??100,mimeType:"audio/wav",zIndex:0,file:o.file})}catch(s){console.warn(`Could not extract audio from ${i.fileName}:`,s instanceof Error?s.message:s)}}}function oe(e,t){const r=URL.createObjectURL(e),i=document.createElement("a");i.href=r,i.download=t,document.body.appendChild(i),i.click(),document.body.removeChild(i),setTimeout(()=>URL.revokeObjectURL(r),1e3)}function Z(e){const t=Math.max(0,Math.floor(e/1e3)),r=Math.floor(t/60).toString().padStart(2,"0"),i=(t%60).toString().padStart(2,"0");return`${r}:${i}`}function ce(e,t){const r=e.buildVideoSegmentsForExport(),s=Je(r,e.getAll()).containerFormat==="webm"?"webm":"mp4";return`${t}.${s}`}function Li(e){e.innerHTML=`

    <p class="desc">
      Trims the head and tail off a single video. Adjust the start and end
      handles, then export.
    </p>

    <div class="field">
      <label for="trim-file">Video file</label>
      <input type="file" id="trim-file" accept="video/*" />
      <div class="file-name" id="trim-meta">No file loaded.</div>
    </div>

    <div class="field" id="trim-controls" style="display: none;">
      <label>Start</label>
      <div class="range-row">
        <input type="range" id="trim-start" min="0" max="100" value="0" step="1" />
        <span class="value" id="trim-start-val">00:00</span>
      </div>
      <label>End</label>
      <div class="range-row">
        <input type="range" id="trim-end" min="0" max="100" value="100" step="1" />
        <span class="value" id="trim-end-val">00:00</span>
      </div>
    </div>

    <button class="action" id="trim-export" disabled>Export trimmed video</button>
  `;const t=ae(),r=de();e.appendChild(t.element),e.appendChild(r.element);let i=null,s=null,a=0,o=0;const n=e.querySelector("#trim-file"),d=e.querySelector("#trim-meta"),l=e.querySelector("#trim-controls"),c=e.querySelector("#trim-start"),h=e.querySelector("#trim-end"),m=e.querySelector("#trim-start-val"),u=e.querySelector("#trim-end-val"),f=e.querySelector("#trim-export");function g(E){c.min="0",c.max=String(E),c.step="100",c.value="0",h.min="0",h.max=String(E),h.step="100",h.value=String(E),a=0,o=E,m.textContent=Z(a),u.textContent=Z(o)}n.addEventListener("change",async()=>{var T;const E=(T=n.files)==null?void 0:T[0];if(E){i=E,d.textContent=`Loading ${E.name}…`;try{s=await ue(E),d.textContent=`${E.name} — ${s.videoWidth}×${s.videoHeight}, ${Z(s.duration)}`,g(s.duration),l.style.display="flex",f.disabled=!1}catch(b){d.textContent=`Failed to read video: ${b.message}`,l.style.display="none",f.disabled=!0}}}),c.addEventListener("input",()=>{a=Number(c.value),a>=o&&(a=Math.max(0,o-100),c.value=String(a)),m.textContent=Z(a)}),h.addEventListener("input",()=>{o=Number(h.value),o<=a&&(o=Math.min(Number(h.max),a+100),h.value=String(o)),u.textContent=Z(o)}),f.addEventListener("click",async()=>{if(!(!i||!s)){f.disabled=!0,r.start(),t.setStatus("Building composition…");try{const E=new ne("Trim sample"),T=o-a,b=E.addVideoMedia(i.name,i.size,0,T,s,i,i.type||"video/mp4");E.updateMedia(b,{trimStartMs:a,durationMs:T}),t.setProgress(0,"Exporting");const x=await le(E,v=>t.setProgress(v.percentage,`Exporting segment ${v.currentSegment}/${v.totalSegments}`)),w=ce(E,"trimmed");oe(x,w),t.setStatus(`Done. Saved ${w} (${(x.size/1024/1024).toFixed(2)} MB).`)}catch(E){t.setError(`Export failed: ${E.message}`)}finally{r.stop(),f.disabled=!1}}})}function Ui(e){e.innerHTML=`
    <p class="desc">
      Composites an image centered on the video, starting at the halfway
      point and continuing to the end.
    </p>

    <div class="field">
      <label for="ov-video">Video file</label>
      <input type="file" id="ov-video" accept="video/*" />
      <div class="file-name" id="ov-video-meta">No video loaded.</div>
    </div>

    <div class="field">
      <label for="ov-image">Image file</label>
      <input type="file" id="ov-image" accept="image/*" />
      <div class="file-name" id="ov-image-meta">No image loaded.</div>
    </div>

    <button class="action" id="ov-export" disabled>Export with overlay</button>
  `;const t=ae(),r=de();e.appendChild(t.element),e.appendChild(r.element);let i=null,s=null,a=null;const o=e.querySelector("#ov-video"),n=e.querySelector("#ov-image"),d=e.querySelector("#ov-video-meta"),l=e.querySelector("#ov-image-meta"),c=e.querySelector("#ov-export");function h(){c.disabled=!(i&&s&&a)}o.addEventListener("change",async()=>{var u;const m=(u=o.files)==null?void 0:u[0];if(m){i=m,d.textContent=`Loading ${m.name}…`;try{s=await ue(m),d.textContent=`${m.name} — ${s.videoWidth}×${s.videoHeight}, ${Z(s.duration)}`}catch(f){d.textContent=`Failed to read video: ${f.message}`,i=null,s=null}h()}}),n.addEventListener("change",()=>{var u;const m=(u=n.files)==null?void 0:u[0];m?(a=m,l.textContent=`${m.name} (${(m.size/1024).toFixed(1)} KB)`):(a=null,l.textContent="No image loaded."),h()}),c.addEventListener("click",async()=>{if(!(!i||!s||!a)){c.disabled=!0,r.start(),t.setStatus("Building composition…");try{const m=new ne("Overlay sample");m.addVideoMedia(i.name,i.size,0,s.duration,s,i,i.type||"video/mp4");const u=Math.floor(s.duration/2),f=s.duration-u;m.addImageMedia(a.name,a.size,a,u,f,25,25,50,50,1,a.type||"image/png"),t.setProgress(0,"Exporting");const g=await le(m,T=>t.setProgress(T.percentage,`Exporting segment ${T.currentSegment}/${T.totalSegments}`)),E=ce(m,"overlay");oe(g,E),t.setStatus(`Done. Saved ${E} (${(g.size/1024/1024).toFixed(2)} MB).`)}catch(m){t.setError(`Export failed: ${m.message}`)}finally{r.stop(),c.disabled=!1}}})}const Ie=1e3,je=1e3,Ye=25,Xe=20;function Vi(e){e.innerHTML=`
    <p class="desc">
      Overlays the same video on top of itself in the top-left corner with
      a ${Xe}px margin, at ${Ye}% of the base
      video's size. The overlay starts ${Ie/1e3}s in
      and ends ${je/1e3}s before the base video ends.
    </p>

    <div class="field">
      <label for="vov-video">Video file</label>
      <input type="file" id="vov-video" accept="video/*" />
      <div class="file-name" id="vov-video-meta">No file loaded.</div>
    </div>

    <button class="action" id="vov-export" disabled>Export with video overlay</button>
  `;const t=ae(),r=de();e.appendChild(t.element),e.appendChild(r.element);let i=null,s=null;const a=e.querySelector("#vov-video"),o=e.querySelector("#vov-video-meta"),n=e.querySelector("#vov-export");a.addEventListener("change",async()=>{var l;const d=(l=a.files)==null?void 0:l[0];if(d){i=d,o.textContent=`Loading ${d.name}…`;try{s=await ue(d);const c=s.duration<=Ie+je;o.textContent=`${d.name} — ${s.videoWidth}×${s.videoHeight}, ${Z(s.duration)}`+(c?" (too short for overlay)":""),n.disabled=c}catch(c){o.textContent=`Failed to read video: ${c.message}`,n.disabled=!0}}}),n.addEventListener("click",async()=>{if(!(!i||!s)){n.disabled=!0,r.start(),t.setStatus("Building composition…");try{const d=new ne("Video overlay sample");d.addVideoMedia(i.name,i.size,0,s.duration,s,i,i.type||"video/mp4");const l=Ie,c=s.duration-Ie-je,h=d.addVideoMedia(i.name,i.size,l,c,s,i,i.type||"video/mp4"),m=s.videoWidth??1,u=s.videoHeight??1,f=Xe/m*100,g=Xe/u*100;d.updateMedia(h,{overlayX:f,overlayY:g,overlayWidth:Ye,overlayHeight:Ye,videoAudioVolume:0}),t.setProgress(0,"Exporting");const E=await le(d,b=>t.setProgress(b.percentage,`Exporting segment ${b.currentSegment}/${b.totalSegments}`)),T=ce(d,"video-overlay");oe(E,T),t.setStatus(`Done. Saved ${T} (${(E.size/1024/1024).toFixed(2)} MB).`)}catch(d){t.setError(`Export failed: ${d.message}`)}finally{r.stop(),n.disabled=!1}}})}async function Oi(e){return new Promise((t,r)=>{const i=URL.createObjectURL(e),s=new Audio;s.preload="metadata",s.src=i,s.addEventListener("loadedmetadata",()=>{URL.revokeObjectURL(i),t(Math.round(s.duration*1e3))}),s.addEventListener("error",()=>{URL.revokeObjectURL(i),r(new Error(`Failed to read audio duration for ${e.name}`))})})}function Ri(e){e.innerHTML=`
    <p class="desc">
      Mutes the video's original audio track and replaces it with a
      supplied audio file.
    </p>

    <div class="field">
      <label for="aud-video">Video file</label>
      <input type="file" id="aud-video" accept="video/*" />
      <div class="file-name" id="aud-video-meta">No video loaded.</div>
    </div>

    <div class="field">
      <label for="aud-audio">Audio file</label>
      <input type="file" id="aud-audio" accept="audio/*" />
      <div class="file-name" id="aud-audio-meta">No audio loaded.</div>
    </div>

    <button class="action" id="aud-export" disabled>Export with new audio</button>
  `;const t=ae(),r=de();e.appendChild(t.element),e.appendChild(r.element);let i=null,s=null,a=null,o=0;const n=e.querySelector("#aud-video"),d=e.querySelector("#aud-audio"),l=e.querySelector("#aud-video-meta"),c=e.querySelector("#aud-audio-meta"),h=e.querySelector("#aud-export");function m(){h.disabled=!(i&&s&&a)}n.addEventListener("change",async()=>{var f;const u=(f=n.files)==null?void 0:f[0];if(u){i=u,l.textContent=`Loading ${u.name}…`;try{s=await ue(u),l.textContent=`${u.name} — ${s.videoWidth}×${s.videoHeight}, ${Z(s.duration)}`}catch(g){l.textContent=`Failed to read video: ${g.message}`,i=null,s=null}m()}}),d.addEventListener("change",async()=>{var f;const u=(f=d.files)==null?void 0:f[0];if(!u)a=null,o=0,c.textContent="No audio loaded.";else{a=u,c.textContent=`Loading ${u.name}…`;try{o=await Oi(u),c.textContent=`${u.name} — ${Z(o)}`}catch(g){c.textContent=`Failed to read audio: ${g.message}`,a=null,o=0}}m()}),h.addEventListener("click",async()=>{if(!(!i||!s||!a)){h.disabled=!0,r.start(),t.setStatus("Building composition…");try{const u=new ne("Custom audio sample"),f=u.addVideoMedia(i.name,i.size,0,s.duration,s,i,i.type||"video/mp4");u.updateMedia(f,{videoAudioVolume:0});const g=Math.min(o,s.duration);u.addAudioMedia(a.name,a.size,a,0,g,o,100,0,a.type||"audio/wav"),t.setProgress(0,"Exporting");const E=await le(u,b=>t.setProgress(b.percentage,`Exporting segment ${b.currentSegment}/${b.totalSegments}`)),T=ce(u,"custom-audio");oe(E,T),t.setStatus(`Done. Saved ${T} (${(E.size/1024/1024).toFixed(2)} MB).`)}catch(u){t.setError(`Export failed: ${u.message}`)}finally{r.stop(),h.disabled=!1}}})}function zi(e){e.innerHTML=`
    <p class="desc">
      Concatenates two videos end-to-end onto a single timeline.
    </p>

    <div class="field">
      <label for="st-video-1">First video</label>
      <input type="file" id="st-video-1" accept="video/*" />
      <div class="file-name" id="st-video-1-meta">No file loaded.</div>
    </div>

    <div class="field">
      <label for="st-video-2">Second video</label>
      <input type="file" id="st-video-2" accept="video/*" />
      <div class="file-name" id="st-video-2-meta">No file loaded.</div>
    </div>

    <button class="action" id="st-export" disabled>Export stitched video</button>
  `;const t=ae(),r=de();e.appendChild(t.element),e.appendChild(r.element);const i=[{file:null,details:null},{file:null,details:null}],s=e.querySelector("#st-export");function a(){s.disabled=!i.every(n=>n.file&&n.details)}function o(n){const d=e.querySelector(`#st-video-${n+1}`),l=e.querySelector(`#st-video-${n+1}-meta`);d.addEventListener("change",async()=>{var h;const c=(h=d.files)==null?void 0:h[0];if(c){i[n].file=c,l.textContent=`Loading ${c.name}…`;try{i[n].details=await ue(c);const m=i[n].details;l.textContent=`${c.name} — ${m.videoWidth}×${m.videoHeight}, ${Z(m.duration)}`}catch(m){l.textContent=`Failed to read video: ${m.message}`,i[n].file=null,i[n].details=null}a()}})}o(0),o(1),s.addEventListener("click",async()=>{if(i.every(n=>n.file&&n.details)){s.disabled=!0,r.start(),t.setStatus("Building composition…");try{const n=new ne("Stitch sample");let d=0;for(const h of i){const m=h.file,u=h.details;n.addVideoMedia(m.name,m.size,d,u.duration,u,m,m.type||"video/mp4"),d+=u.duration}t.setProgress(0,"Exporting");const l=await le(n,h=>t.setProgress(h.percentage,`Exporting segment ${h.currentSegment}/${h.totalSegments}`)),c=ce(n,"stitched");oe(l,c),t.setStatus(`Done. Saved ${c} (${(l.size/1024/1024).toFixed(2)} MB).`)}catch(n){t.setError(`Export failed: ${n.message}`)}finally{r.stop(),s.disabled=!1}}})}const Ni=["FadeIn","WipeDownIn","WipeUpIn","WipeLeftIn","WipeRightIn","ExplodeIn"],Hi=["FadeOut","WipeDownOut","WipeUpOut","WipeLeftOut","WipeRightOut","ImplodeOut"],Ce=2e3,Be=250,Le=1e4;function Et(e){return['<option value="">(none)</option>',...e.map(t=>`<option value="${t}">${t}</option>`)].join("")}function Wi(e){e.innerHTML=`
    <p class="desc">
      Applies optional start and end transitions to a single video. Use the
      slider next to each transition to set its duration
      (${Be/1e3}s to ${Le/1e3}s).
    </p>

    <div class="field">
      <label for="tr-file">Video file</label>
      <input type="file" id="tr-file" accept="video/*" />
      <div class="file-name" id="tr-meta">No file loaded.</div>
    </div>

    <div class="field">
      <label for="tr-start">Start transition</label>
      <div class="transition-row">
        <select id="tr-start">${Et(Ni)}</select>
        <input type="range" id="tr-start-duration"
          min="${Be}" max="${Le}"
          step="250" value="${Ce}" />
        <span class="range-value" id="tr-start-duration-value">${(Ce/1e3).toFixed(2)}s</span>
      </div>
    </div>

    <div class="field">
      <label for="tr-end">End transition</label>
      <div class="transition-row">
        <select id="tr-end">${Et(Hi)}</select>
        <input type="range" id="tr-end-duration"
          min="${Be}" max="${Le}"
          step="250" value="${Ce}" />
        <span class="range-value" id="tr-end-duration-value">${(Ce/1e3).toFixed(2)}s</span>
      </div>
    </div>

    <button class="action" id="tr-export" disabled>Export with transitions</button>
  `;const t=ae(),r=de();e.appendChild(t.element),e.appendChild(r.element);let i=null,s=null;const a=e.querySelector("#tr-file"),o=e.querySelector("#tr-meta"),n=e.querySelector("#tr-start"),d=e.querySelector("#tr-end"),l=e.querySelector("#tr-start-duration"),c=e.querySelector("#tr-start-duration-value"),h=e.querySelector("#tr-end-duration"),m=e.querySelector("#tr-end-duration-value"),u=e.querySelector("#tr-export"),f=E=>`${(E/1e3).toFixed(2)}s`,g=E=>{const T=Number.parseInt(E,10);return Number.isFinite(T)?Math.min(Le,Math.max(Be,T)):Ce};l.addEventListener("input",()=>{c.textContent=f(g(l.value))}),h.addEventListener("input",()=>{m.textContent=f(g(h.value))}),a.addEventListener("change",async()=>{var T;const E=(T=a.files)==null?void 0:T[0];if(E){i=E,o.textContent=`Loading ${E.name}…`;try{s=await ue(E),o.textContent=`${E.name} — ${s.videoWidth}×${s.videoHeight}, ${Z(s.duration)}`,u.disabled=!1}catch(b){o.textContent=`Failed to read video: ${b.message}`,u.disabled=!0}}}),u.addEventListener("click",async()=>{if(!(!i||!s)){u.disabled=!0,r.start(),t.setStatus("Building composition…");try{const E=new ne("Transitions sample");E.addVideoMedia(i.name,i.size,0,s.duration,s,i,i.type||"video/mp4");const T=n.value,b=d.value;T&&E.addTransition(T,0,g(l.value)),b&&E.addTransition(b,0,g(h.value)),t.setProgress(0,"Exporting");const x=await le(E,v=>t.setProgress(v.percentage,`Exporting segment ${v.currentSegment}/${v.totalSegments}`)),w=ce(E,"transitions");oe(x,w),t.setStatus(`Done. Saved ${w} (${(x.size/1024/1024).toFixed(2)} MB).`)}catch(E){t.setError(`Export failed: ${E.message}`)}finally{r.stop(),u.disabled=!1}}})}const _i=["none","topDown","bottomUp","fromLeft","fromRight","perspectiveCrawl","captionsTop","captionsMiddle","captionsBottom"];function Ki(){return _i.map(e=>`<option value="${e}">${e}</option>`).join("")}function Gi(e){e.innerHTML=`
    <p class="desc">
      Overlays an animated title on top of the video for the first half of
      its duration. The title card has a transparent background so the
      video shows through.
    </p>

    <div class="field">
      <label for="ti-text">Title text</label>
      <textarea id="ti-text" rows="3" placeholder="Enter title text…">Hello, world</textarea>
    </div>

    <div class="field">
      <label for="ti-animation">Animation</label>
      <select id="ti-animation">${Ki()}</select>
    </div>

    <div class="field">
      <label for="ti-file">Video file</label>
      <input type="file" id="ti-file" accept="video/*" />
      <div class="file-name" id="ti-meta">No file loaded.</div>
    </div>

    <button class="action" id="ti-export" disabled>Export with title</button>
  `;const t=ae(),r=de();e.appendChild(t.element),e.appendChild(r.element);let i=null,s=null;const a=e.querySelector("#ti-text"),o=e.querySelector("#ti-animation"),n=e.querySelector("#ti-file"),d=e.querySelector("#ti-meta"),l=e.querySelector("#ti-export");n.addEventListener("change",async()=>{var h;const c=(h=n.files)==null?void 0:h[0];if(c){i=c,d.textContent=`Loading ${c.name}…`;try{s=await ue(c),d.textContent=`${c.name} — ${s.videoWidth}×${s.videoHeight}, ${Z(s.duration)}`,l.disabled=!1}catch(m){d.textContent=`Failed to read video: ${m.message}`,l.disabled=!0}}}),l.addEventListener("click",async()=>{if(!(!i||!s)){l.disabled=!0,r.start(),t.setStatus("Building composition…");try{const c=new ne("Titles sample");c.addVideoMedia(i.name,i.size,0,s.duration,s,i,i.type||"video/mp4");const h={text:a.value||"Title",font:"sans-serif",fontSize:72,backgroundColor:"transparent",textColor:"#ffffff",animation:o.value,textAlign:"center",bold:!0,italic:!1,strikethrough:!1,shadowEnabled:!1,shadowOffset:0,shadowColor:"#000000"},m=Math.floor(s.duration/2);c.addTitleMedia("Title card",0,m,h),t.setProgress(0,"Exporting");const u=await le(c,g=>t.setProgress(g.percentage,`Exporting segment ${g.currentSegment}/${g.totalSegments}`)),f=ce(c,"titles");oe(u,f),t.setStatus(`Done. Saved ${f} (${(u.size/1024/1024).toFixed(2)} MB).`)}catch(c){t.setError(`Export failed: ${c.message}`)}finally{r.stop(),l.disabled=!1}}})}function Re(e){const t=document.createElement("div");t.className="field";const r=document.createElement("label"),i=`${e.idPrefix}-file`;r.htmlFor=i,r.textContent=e.label,t.appendChild(r);const s=document.createElement("input");s.type="file",s.id=i,s.accept="video/*",t.appendChild(s);const a=document.createElement("div");a.className="file-name",a.textContent="No file loaded.",t.appendChild(a);const o={element:t,file:null,details:null};return s.addEventListener("change",async()=>{var d;const n=((d=s.files)==null?void 0:d[0])??null;if(!n){o.file=null,o.details=null,a.textContent="No file loaded.",e.onChange(null,null);return}a.textContent=`Loading ${n.name}…`;try{const l=await ue(n);o.file=n,o.details=l,a.textContent=`${n.name} — ${l.videoWidth}×${l.videoHeight}, ${Z(l.duration)}`,e.onChange(n,l)}catch(l){o.file=null,o.details=null,a.textContent=`Failed to read video: ${l.message}`,e.onChange(null,null)}}),o}function Ae(e){const t=document.createElement("div");t.className="field";const r=document.createElement("label");r.textContent=e.label,t.appendChild(r);const i=document.createElement("div");i.className="range-row",t.appendChild(i);const s=document.createElement("input");s.type="range",s.min=String(e.min),s.max=String(e.max),s.step=String(e.step??1);const a=e.value??e.min;s.value=String(a),i.appendChild(s);const o=document.createElement("span");o.className="value";const n=e.format??(h=>String(h));o.textContent=n(a),i.appendChild(o);let d=a;function l(h){d=h,o.textContent=n(h)}return s.addEventListener("input",()=>{var h;l(Number(s.value)),(h=e.onChange)==null||h.call(e,d)}),{element:t,get value(){return d},setValue(h){s.value=String(h),l(Number(s.value))},setRange(h,m,u){s.min=String(h),s.max=String(m),u!==void 0&&(s.step=String(u)),l(Number(s.value))},setDisabled(h){s.disabled=h}}}function Ut(e={}){const t=e.minGapMs??100,r=e.stepMs??100,i=e.startLabel??"Start",s=e.endLabel??"End",a=document.createElement("div");let o=0,n,d;function l(){var c;(c=e.onChange)==null||c.call(e,n.value,d.value)}return n=Ae({label:i,min:0,max:0,step:r,value:0,format:Z,onChange:c=>{if(c>=d.value){const h=Math.max(0,d.value-t);n.setValue(h)}l()}}),d=Ae({label:s,min:0,max:0,step:r,value:0,format:Z,onChange:c=>{if(c<=n.value){const h=Math.min(o,n.value+t);d.setValue(h)}l()}}),a.appendChild(n.element),a.appendChild(d.element),{element:a,get startMs(){return n.value},get endMs(){return d.value},setDuration(c){o=c,n.setRange(0,c,r),d.setRange(0,c,r),n.setValue(0),d.setValue(c)},setDisabled(c){n.setDisabled(c),d.setDisabled(c)}}}function qi(e){e.innerHTML=`
    <p class="desc">
      Mutes or replaces a window of the video's audio with a censor tone.
      The video plays through unchanged; only the selected range of the
      audio track is replaced.
    </p>
  `;let t=null,r=null;const i=Re({label:"Video file",idPrefix:"bleep",onChange:(h,m)=>{t=h,r=m,m?(o.setDuration(m.duration),o.setDisabled(!1)):(o.setDuration(0),o.setDisabled(!0)),c()}});e.appendChild(i.element);const s=document.createElement("div");s.className="field",s.innerHTML=`
    <label for="bleep-kind">Bleep kind</label>
    <select id="bleep-kind">
      <option value="tone">Tone (high-pitched censor)</option>
      <option value="silent">Silent</option>
    </select>
  `,e.appendChild(s);const a=s.querySelector("#bleep-kind"),o=Ut({startLabel:"Bleep start",endLabel:"Bleep end",onChange:()=>c()});o.setDisabled(!0),e.appendChild(o.element);const n=document.createElement("button");n.className="action",n.textContent="Export with bleep",n.disabled=!0,e.appendChild(n);const d=ae(),l=de();e.appendChild(d.element),e.appendChild(l.element);function c(){n.disabled=!(t&&r&&o.endMs>o.startMs)}n.addEventListener("click",async()=>{if(!(!t||!r)){n.disabled=!0,l.start(),d.setStatus("Building composition…");try{const h=new ne("Bleeps sample"),m=h.addVideoMedia(t.name,t.size,0,r.duration,r,t,t.type||"video/mp4");h.addBleep(m,a.value,o.startMs,o.endMs-o.startMs),d.setProgress(0,"Exporting");const u=await le(h,g=>d.setProgress(g.percentage,`Exporting segment ${g.currentSegment}/${g.totalSegments}`)),f=ce(h,"bleeped");oe(u,f),d.setStatus(`Done. Saved ${f} (${(u.size/1024/1024).toFixed(2)} MB).`)}catch(h){d.setError(`Export failed: ${h.message}`)}finally{l.stop(),n.disabled=!1}}})}const ji=[{value:"BlackAndWhite",label:"Black & White"},{value:"Brightness",label:"Brightness"},{value:"Contrast",label:"Contrast"},{value:"CoolTone",label:"Cool Tone"},{value:"Dreamy",label:"Dreamy"},{value:"HighContrastBW",label:"High Contrast B&W"},{value:"HueRotate",label:"Hue Rotate"},{value:"Invert",label:"Invert"},{value:"Saturate",label:"Saturate"},{value:"Sepia",label:"Sepia"},{value:"Vintage",label:"Vintage"},{value:"WarmTone",label:"Warm Tone"},{value:"Blur-50",label:"Blur"},{value:"TintRed-60",label:"Tint (Red)"},{value:"TintGreen-60",label:"Tint (Green)"},{value:"TintBlue-60",label:"Tint (Blue)"}];function Yi(e){e.innerHTML=`
    <p class="desc">
      Applies a single video filter to the source and re-exports.
    </p>
  `;let t=null,r=null;const i=Re({label:"Video file",idPrefix:"flt",onChange:(l,c)=>{t=l,r=c,o.disabled=!(l&&c)}});e.appendChild(i.element);const s=document.createElement("div");s.className="field",s.innerHTML=`
    <label for="flt-select">Filter</label>
    <select id="flt-select">
      ${ji.map(l=>`<option value="${l.value}">${l.label}</option>`).join("")}
    </select>
  `,e.appendChild(s);const a=s.querySelector("#flt-select"),o=document.createElement("button");o.className="action",o.textContent="Export with filter",o.disabled=!0,e.appendChild(o);const n=ae(),d=de();e.appendChild(n.element),e.appendChild(d.element),o.addEventListener("click",async()=>{if(!(!t||!r)){o.disabled=!0,d.start(),n.setStatus("Building composition…");try{const l=new ne("Filters sample"),c=l.addVideoMedia(t.name,t.size,0,r.duration,r,t,t.type||"video/mp4");l.updateMedia(c,{filters:[a.value]}),n.setProgress(0,"Exporting");const h=await le(l,u=>n.setProgress(u.percentage,`Exporting segment ${u.currentSegment}/${u.totalSegments}`)),m=ce(l,"filtered");oe(h,m),n.setStatus(`Done. Saved ${m} (${(h.size/1024/1024).toFixed(2)} MB).`)}catch(l){n.setError(`Export failed: ${l.message}`)}finally{d.stop(),o.disabled=!1}}})}async function Xi(e){const t=URL.createObjectURL(e),r=document.createElement("video");return r.preload="auto",r.muted=!0,r.src=t,await new Promise((i,s)=>{r.addEventListener("loadeddata",()=>i(),{once:!0}),r.addEventListener("error",()=>s(new Error("Failed to load video")),{once:!0})}),r}function Zi(e,t){return new Promise((r,i)=>{const s=()=>{e.removeEventListener("seeked",s);try{const a=document.createElement("canvas");a.width=e.videoWidth,a.height=e.videoHeight;const o=a.getContext("2d");if(!o)throw new Error("Failed to acquire 2D context");o.drawImage(e,0,0,a.width,a.height),a.toBlob(n=>{n?r(n):i(new Error("Canvas toBlob returned null"))},"image/png")}catch(a){i(a)}};e.addEventListener("seeked",s),e.currentTime=t})}function Qi(e){e.innerHTML=`
    <p class="desc">
      Captures a single frame at the chosen start time and holds it on
      screen for the chosen duration. The video resumes after the freeze.
    </p>
  `;let t=null,r=null;const i=Re({label:"Video file",idPrefix:"fz",onChange:(l,c)=>{t=l,r=c,c?(s.setRange(0,Math.max(0,c.duration-100),100),s.setValue(Math.floor(c.duration/2)),s.setDisabled(!1),a.setDisabled(!1),o.disabled=!1):(s.setDisabled(!0),a.setDisabled(!0),o.disabled=!0)}});e.appendChild(i.element);const s=Ae({label:"Freeze start",min:0,max:0,step:100,value:0,format:Z});s.setDisabled(!0),e.appendChild(s.element);const a=Ae({label:"Freeze duration (seconds)",min:1,max:10,step:1,value:2,format:l=>`${l}s`});a.setDisabled(!0),e.appendChild(a.element);const o=document.createElement("button");o.className="action",o.textContent="Export with freeze",o.disabled=!0,e.appendChild(o);const n=ae(),d=de();e.appendChild(n.element),e.appendChild(d.element),o.addEventListener("click",async()=>{if(!t||!r)return;o.disabled=!0,d.start();const l=s.value,c=a.value*1e3,h=r.duration;let m=null;try{n.setStatus("Capturing freeze frame…"),m=await Xi(t);const u=await Zi(m,l/1e3),f=new File([u],`freeze-${l}.png`,{type:"image/png"});n.setStatus("Building composition…");const g=new ne("Freeze sample");if(l>0){const w=g.addVideoMedia(t.name,t.size,0,l,r,t,t.type||"video/mp4");g.updateMedia(w,{trimStartMs:0,durationMs:l})}const E={text:"",font:"sans-serif",fontSize:48,backgroundColor:"transparent",backgroundImageFile:f,textColor:"transparent",animation:"none",textAlign:"center",bold:!1,italic:!1,strikethrough:!1,shadowEnabled:!1,shadowOffset:0,shadowColor:"#000000"};g.addTitleMedia("Freeze frame",l,c,E);const T=h-l;if(T>0){const w=g.addVideoMedia(t.name,t.size,l+c,T,r,t,t.type||"video/mp4");g.updateMedia(w,{trimStartMs:l,durationMs:T})}n.setProgress(0,"Exporting");const b=await le(g,w=>n.setProgress(w.percentage,`Exporting segment ${w.currentSegment}/${w.totalSegments}`)),x=ce(g,"frozen");oe(b,x),n.setStatus(`Done. Saved ${x} (${(b.size/1024/1024).toFixed(2)} MB).`)}catch(u){n.setError(`Export failed: ${u.message}`)}finally{m&&URL.revokeObjectURL(m.src),d.stop(),o.disabled=!1}})}function Ji(e,t){return new Promise((r,i)=>{const s=()=>{e.removeEventListener("seeked",s),e.removeEventListener("error",a);try{const o=document.createElement("canvas");o.width=e.videoWidth,o.height=e.videoHeight;const n=o.getContext("2d");if(!n)throw new Error("Failed to acquire 2D context");n.drawImage(e,0,0,o.width,o.height),o.toBlob(d=>{d?r(d):i(new Error("Canvas toBlob returned null"))},"image/png")}catch(o){i(o)}},a=()=>{e.removeEventListener("seeked",s),e.removeEventListener("error",a),i(new Error("Video seek failed"))};e.addEventListener("seeked",s),e.addEventListener("error",a),e.currentTime=t})}async function er(e){const t=URL.createObjectURL(e),r=document.createElement("video");return r.preload="auto",r.muted=!0,r.src=t,await new Promise((i,s)=>{r.addEventListener("loadeddata",()=>i(),{once:!0}),r.addEventListener("error",()=>s(new Error("Failed to load video")),{once:!0})}),r}function Tt(e,t,r){if(t<=e||r<=0)return 0;const i=(t-e)/1e3;return Math.max(0,Math.floor(i*r)+1)}function tr(e){e.innerHTML=`
    <p class="desc">
      Captures still frames between the chosen start and end times at the
      selected frame rate. Each frame is downloaded as an individual PNG.
    </p>
  `;let t=null,r=null;const i=Re({label:"Video file",idPrefix:"ex",onChange:(c,h)=>{t=c,r=h,h?(s.setDuration(h.duration),s.setDisabled(!1),a.setDisabled(!1)):(s.setDuration(0),s.setDisabled(!0),a.setDisabled(!0)),l()}});e.appendChild(i.element);const s=Ut({startLabel:"Start time",endLabel:"End time",onChange:()=>l()});s.setDisabled(!0),e.appendChild(s.element);const a=Ae({label:"Frames per second",min:1,max:30,step:1,value:1,format:c=>`${c} fps`,onChange:()=>l()});a.setDisabled(!0),e.appendChild(a.element);const o=document.createElement("div");o.className="field file-name",o.textContent="Select a video to begin.",e.appendChild(o);const n=document.createElement("button");n.className="action",n.textContent="Extract frames",n.disabled=!0,e.appendChild(n);const d=ae();e.appendChild(d.element);function l(){if(!t||!r){o.textContent="Select a video to begin.",n.disabled=!0;return}const c=Tt(s.startMs,s.endMs,a.value),h=Math.max(0,s.endMs-s.startMs);o.textContent=`Will extract ${c} frame(s) from ${Z(s.startMs)} to ${Z(s.endMs)} (${(h/1e3).toFixed(1)}s @ ${a.value} fps).`,n.disabled=c===0}n.addEventListener("click",async()=>{if(!t||!r)return;n.disabled=!0;const c=s.startMs,h=s.endMs,m=a.value,u=Tt(c,h,m),f=1e3/m,g=t.name.replace(/\.[^.]+$/,"");d.setStatus("Loading video for capture…");let E=null;try{E=await er(t);for(let T=0;T<u;T++){const b=Math.min(h,c+T*f);d.setProgress(Math.round((T+1)/u*100),`Capturing frame ${T+1}/${u} at ${Z(b)}`);const x=await Ji(E,b/1e3),w=`${g}-frame-${String(T+1).padStart(4,"0")}.png`;oe(x,w)}d.setStatus(`Done. Extracted ${u} frame(s).`)}catch(T){d.setError(`Extract failed: ${T.message}`)}finally{E&&URL.revokeObjectURL(E.src),n.disabled=!1}})}const ir=`/**\r
 * Scenario 1 — Tip & Tail trim and export.\r
 */\r
\r
import { VideolabComposer } from '@videolab/core';\r
import type { VideoDetails } from '@videolab/core';\r
import { createDebugLog } from '../components/debugLog';\r
import { createStatusBar } from '../components/statusBar';\r
import {\r
  downloadBlob,\r
  formatMs,\r
  loadVideoMetadata,\r
  outputFileNameFor,\r
  runExport,\r
} from '../util';\r
\r
export function renderTrimScenario(host: HTMLElement): void {\r
  host.innerHTML = \`\r
\r
    <p class="desc">\r
      Trims the head and tail off a single video. Adjust the start and end\r
      handles, then export.\r
    </p>\r
\r
    <div class="field">\r
      <label for="trim-file">Video file</label>\r
      <input type="file" id="trim-file" accept="video/*" />\r
      <div class="file-name" id="trim-meta">No file loaded.</div>\r
    </div>\r
\r
    <div class="field" id="trim-controls" style="display: none;">\r
      <label>Start</label>\r
      <div class="range-row">\r
        <input type="range" id="trim-start" min="0" max="100" value="0" step="1" />\r
        <span class="value" id="trim-start-val">00:00</span>\r
      </div>\r
      <label>End</label>\r
      <div class="range-row">\r
        <input type="range" id="trim-end" min="0" max="100" value="100" step="1" />\r
        <span class="value" id="trim-end-val">00:00</span>\r
      </div>\r
    </div>\r
\r
    <button class="action" id="trim-export" disabled>Export trimmed video</button>\r
  \`;\r
\r
  const statusBar = createStatusBar();\r
  const debugLog = createDebugLog();\r
  host.appendChild(statusBar.element);\r
  host.appendChild(debugLog.element);\r
\r
  let file: File | null = null;\r
  let details: VideoDetails | null = null;\r
  let startMs = 0;\r
  let endMs = 0;\r
\r
  const fileInput = host.querySelector<HTMLInputElement>('#trim-file')!;\r
  const meta = host.querySelector<HTMLDivElement>('#trim-meta')!;\r
  const controls = host.querySelector<HTMLDivElement>('#trim-controls')!;\r
  const startInput = host.querySelector<HTMLInputElement>('#trim-start')!;\r
  const endInput = host.querySelector<HTMLInputElement>('#trim-end')!;\r
  const startVal = host.querySelector<HTMLSpanElement>('#trim-start-val')!;\r
  const endVal = host.querySelector<HTMLSpanElement>('#trim-end-val')!;\r
  const exportBtn = host.querySelector<HTMLButtonElement>('#trim-export')!;\r
\r
  function syncSlidersFromDuration(durationMs: number): void {\r
    startInput.min = '0';\r
    startInput.max = String(durationMs);\r
    startInput.step = '100';\r
    startInput.value = '0';\r
    endInput.min = '0';\r
    endInput.max = String(durationMs);\r
    endInput.step = '100';\r
    endInput.value = String(durationMs);\r
    startMs = 0;\r
    endMs = durationMs;\r
    startVal.textContent = formatMs(startMs);\r
    endVal.textContent = formatMs(endMs);\r
  }\r
\r
  fileInput.addEventListener('change', async () => {\r
    const picked = fileInput.files?.[0];\r
    if (!picked) return;\r
    file = picked;\r
    meta.textContent = \`Loading \${picked.name}…\`;\r
    try {\r
      details = await loadVideoMetadata(picked);\r
      meta.textContent = \`\${picked.name} — \${details.videoWidth}×\${details.videoHeight}, \${formatMs(\r
        details.duration\r
      )}\`;\r
      syncSlidersFromDuration(details.duration);\r
      controls.style.display = 'flex';\r
      exportBtn.disabled = false;\r
    } catch (err) {\r
      meta.textContent = \`Failed to read video: \${(err as Error).message}\`;\r
      controls.style.display = 'none';\r
      exportBtn.disabled = true;\r
    }\r
  });\r
\r
  startInput.addEventListener('input', () => {\r
    startMs = Number(startInput.value);\r
    if (startMs >= endMs) {\r
      startMs = Math.max(0, endMs - 100);\r
      startInput.value = String(startMs);\r
    }\r
    startVal.textContent = formatMs(startMs);\r
  });\r
\r
  endInput.addEventListener('input', () => {\r
    endMs = Number(endInput.value);\r
    if (endMs <= startMs) {\r
      endMs = Math.min(Number(endInput.max), startMs + 100);\r
      endInput.value = String(endMs);\r
    }\r
    endVal.textContent = formatMs(endMs);\r
  });\r
\r
  exportBtn.addEventListener('click', async () => {\r
    if (!file || !details) return;\r
    exportBtn.disabled = true;\r
    debugLog.start();\r
    statusBar.setStatus('Building composition…');\r
    try {\r
      // ============================================================\r
      //  This is where the magic begins\r
      // ============================================================\r
      const composer = new VideolabComposer('Trim sample');\r
      const durationMs = endMs - startMs;\r
      // Add the source video to the timeline for the trimmed length.\r
      const guid = composer.addVideoMedia(\r
        file.name,\r
        file.size,\r
        0,\r
        durationMs,\r
        details,\r
        file,\r
        file.type || 'video/mp4'\r
      );\r
      // Apply the trim by cropping the source from startMs.\r
      composer.updateMedia(guid, {\r
        trimStartMs: startMs,\r
        durationMs,\r
      });\r
\r
      statusBar.setProgress(0, 'Exporting');\r
      const blob = await runExport(composer, (p) =>\r
        statusBar.setProgress(p.percentage, \`Exporting segment \${p.currentSegment}/\${p.totalSegments}\`)\r
      );\r
\r
      const fileName = outputFileNameFor(composer, 'trimmed');\r
      downloadBlob(blob, fileName);\r
      statusBar.setStatus(\`Done. Saved \${fileName} (\${(blob.size / 1024 / 1024).toFixed(2)} MB).\`);\r
    } catch (err) {\r
      statusBar.setError(\`Export failed: \${(err as Error).message}\`);\r
    } finally {\r
      debugLog.stop();\r
      exportBtn.disabled = false;\r
    }\r
  });\r
}\r
`,rr=`/**\r
 * Scenario 2 — Image overlay.\r
 */\r
\r
import { VideolabComposer } from '@videolab/core';\r
import type { VideoDetails } from '@videolab/core';\r
import { createDebugLog } from '../components/debugLog';\r
import { createStatusBar } from '../components/statusBar';\r
import {\r
  downloadBlob,\r
  formatMs,\r
  loadVideoMetadata,\r
  outputFileNameFor,\r
  runExport,\r
} from '../util';\r
\r
export function renderOverlayScenario(host: HTMLElement): void {\r
  host.innerHTML = \`\r
    <p class="desc">\r
      Composites an image centered on the video, starting at the halfway\r
      point and continuing to the end.\r
    </p>\r
\r
    <div class="field">\r
      <label for="ov-video">Video file</label>\r
      <input type="file" id="ov-video" accept="video/*" />\r
      <div class="file-name" id="ov-video-meta">No video loaded.</div>\r
    </div>\r
\r
    <div class="field">\r
      <label for="ov-image">Image file</label>\r
      <input type="file" id="ov-image" accept="image/*" />\r
      <div class="file-name" id="ov-image-meta">No image loaded.</div>\r
    </div>\r
\r
    <button class="action" id="ov-export" disabled>Export with overlay</button>\r
  \`;\r
\r
  const statusBar = createStatusBar();\r
  const debugLog = createDebugLog();\r
  host.appendChild(statusBar.element);\r
  host.appendChild(debugLog.element);\r
\r
  let videoFile: File | null = null;\r
  let videoDetails: VideoDetails | null = null;\r
  let imageFile: File | null = null;\r
\r
  const videoInput = host.querySelector<HTMLInputElement>('#ov-video')!;\r
  const imageInput = host.querySelector<HTMLInputElement>('#ov-image')!;\r
  const videoMeta = host.querySelector<HTMLDivElement>('#ov-video-meta')!;\r
  const imageMeta = host.querySelector<HTMLDivElement>('#ov-image-meta')!;\r
  const exportBtn = host.querySelector<HTMLButtonElement>('#ov-export')!;\r
\r
  function refreshButton(): void {\r
    exportBtn.disabled = !(videoFile && videoDetails && imageFile);\r
  }\r
\r
  videoInput.addEventListener('change', async () => {\r
    const picked = videoInput.files?.[0];\r
    if (!picked) return;\r
    videoFile = picked;\r
    videoMeta.textContent = \`Loading \${picked.name}…\`;\r
    try {\r
      videoDetails = await loadVideoMetadata(picked);\r
      videoMeta.textContent = \`\${picked.name} — \${videoDetails.videoWidth}×\${videoDetails.videoHeight}, \${formatMs(\r
        videoDetails.duration\r
      )}\`;\r
    } catch (err) {\r
      videoMeta.textContent = \`Failed to read video: \${(err as Error).message}\`;\r
      videoFile = null;\r
      videoDetails = null;\r
    }\r
    refreshButton();\r
  });\r
\r
  imageInput.addEventListener('change', () => {\r
    const picked = imageInput.files?.[0];\r
    if (!picked) {\r
      imageFile = null;\r
      imageMeta.textContent = 'No image loaded.';\r
    } else {\r
      imageFile = picked;\r
      imageMeta.textContent = \`\${picked.name} (\${(picked.size / 1024).toFixed(1)} KB)\`;\r
    }\r
    refreshButton();\r
  });\r
\r
  exportBtn.addEventListener('click', async () => {\r
    if (!videoFile || !videoDetails || !imageFile) return;\r
    exportBtn.disabled = true;\r
    debugLog.start();\r
    statusBar.setStatus('Building composition…');\r
    try {\r
      // ============================================================\r
      //  This is where the magic begins\r
      // ============================================================\r
      const composer = new VideolabComposer('Overlay sample');\r
\r
      // Add the source video to the timeline.\r
      composer.addVideoMedia(\r
        videoFile.name,\r
        videoFile.size,\r
        0,\r
        videoDetails.duration,\r
        videoDetails,\r
        videoFile,\r
        videoFile.type || 'video/mp4'\r
      );\r
\r
      const halfway = Math.floor(videoDetails.duration / 2);\r
      const overlayDurationMs = videoDetails.duration - halfway;\r
      // Add the image overlay starting halfway through the video.\r
      composer.addImageMedia(\r
        imageFile.name,\r
        imageFile.size,\r
        imageFile,\r
        halfway,\r
        overlayDurationMs,\r
        /* x */ 25,\r
        /* y */ 25,\r
        /* width */ 50,\r
        /* height */ 50,\r
        /* zIndex */ 1,\r
        imageFile.type || 'image/png'\r
      );\r
\r
      statusBar.setProgress(0, 'Exporting');\r
      const blob = await runExport(composer, (p) =>\r
        statusBar.setProgress(p.percentage, \`Exporting segment \${p.currentSegment}/\${p.totalSegments}\`)\r
      );\r
\r
      const fileName = outputFileNameFor(composer, 'overlay');\r
      downloadBlob(blob, fileName);\r
      statusBar.setStatus(\`Done. Saved \${fileName} (\${(blob.size / 1024 / 1024).toFixed(2)} MB).\`);\r
    } catch (err) {\r
      statusBar.setError(\`Export failed: \${(err as Error).message}\`);\r
    } finally {\r
      debugLog.stop();\r
      exportBtn.disabled = false;\r
    }\r
  });\r
}\r
`,sr=`/**\r
 * Scenario 7 — Video overlay (picture-in-picture).\r
 *\r
 * Takes a single video and overlays the same clip on top of itself,\r
 * centered and half-sized. The overlay starts 1 second into the base\r
 * video and ends 1 second before the base ends.\r
 */\r
\r
import { VideolabComposer } from '@videolab/core';\r
import type { VideoDetails } from '@videolab/core';\r
import { createDebugLog } from '../components/debugLog';\r
import { createStatusBar } from '../components/statusBar';\r
import {\r
  downloadBlob,\r
  formatMs,\r
  loadVideoMetadata,\r
  outputFileNameFor,\r
  runExport,\r
} from '../util';\r
\r
const OVERLAY_HEAD_MARGIN_MS = 1000;\r
const OVERLAY_TAIL_MARGIN_MS = 1000;\r
const OVERLAY_SIZE_PCT = 25;\r
const OVERLAY_MARGIN_PX = 20;\r
\r
export function renderVideoOverlayScenario(host: HTMLElement): void {\r
  host.innerHTML = \`\r
    <p class="desc">\r
      Overlays the same video on top of itself in the top-left corner with\r
      a \${OVERLAY_MARGIN_PX}px margin, at \${OVERLAY_SIZE_PCT}% of the base\r
      video's size. The overlay starts \${OVERLAY_HEAD_MARGIN_MS / 1000}s in\r
      and ends \${OVERLAY_TAIL_MARGIN_MS / 1000}s before the base video ends.\r
    </p>\r
\r
    <div class="field">\r
      <label for="vov-video">Video file</label>\r
      <input type="file" id="vov-video" accept="video/*" />\r
      <div class="file-name" id="vov-video-meta">No file loaded.</div>\r
    </div>\r
\r
    <button class="action" id="vov-export" disabled>Export with video overlay</button>\r
  \`;\r
\r
  const statusBar = createStatusBar();\r
  const debugLog = createDebugLog();\r
  host.appendChild(statusBar.element);\r
  host.appendChild(debugLog.element);\r
\r
  let file: File | null = null;\r
  let details: VideoDetails | null = null;\r
\r
  const fileInput = host.querySelector<HTMLInputElement>('#vov-video')!;\r
  const meta = host.querySelector<HTMLDivElement>('#vov-video-meta')!;\r
  const exportBtn = host.querySelector<HTMLButtonElement>('#vov-export')!;\r
\r
  fileInput.addEventListener('change', async () => {\r
    const picked = fileInput.files?.[0];\r
    if (!picked) return;\r
    file = picked;\r
    meta.textContent = \`Loading \${picked.name}…\`;\r
    try {\r
      details = await loadVideoMetadata(picked);\r
      const tooShort =\r
        details.duration <= OVERLAY_HEAD_MARGIN_MS + OVERLAY_TAIL_MARGIN_MS;\r
      meta.textContent =\r
        \`\${picked.name} — \${details.videoWidth}×\${details.videoHeight}, \${formatMs(details.duration)}\` +\r
        (tooShort ? ' (too short for overlay)' : '');\r
      exportBtn.disabled = tooShort;\r
    } catch (err) {\r
      meta.textContent = \`Failed to read video: \${(err as Error).message}\`;\r
      exportBtn.disabled = true;\r
    }\r
  });\r
\r
  exportBtn.addEventListener('click', async () => {\r
    if (!file || !details) return;\r
    exportBtn.disabled = true;\r
    debugLog.start();\r
    statusBar.setStatus('Building composition…');\r
    try {\r
      // ============================================================\r
      //  This is where the magic begins\r
      // ============================================================\r
      const composer = new VideolabComposer('Video overlay sample');\r
\r
      // Base video: full length, starting at time 0.\r
      composer.addVideoMedia(\r
        file.name,\r
        file.size,\r
        0,\r
        details.duration,\r
        details,\r
        file,\r
        file.type || 'video/mp4'\r
      );\r
\r
      // Overlay: same video, 1s in, ending 1s before the base ends.\r
      const startTimeMs = OVERLAY_HEAD_MARGIN_MS;\r
      const overlayDurationMs =\r
        details.duration - OVERLAY_HEAD_MARGIN_MS - OVERLAY_TAIL_MARGIN_MS;\r
\r
      const overlayGuid = composer.addVideoMedia(\r
        file.name,\r
        file.size,\r
        startTimeMs,\r
        overlayDurationMs,\r
        details,\r
        file,\r
        file.type || 'video/mp4'\r
      );\r
\r
      // Top-left corner with a 20px margin, sized to 1/4 of the base\r
      // video's dimensions. Overlay coords are percentages of the base\r
      // video's pixel dimensions, so convert the px margin accordingly.\r
      const baseWidth = details.videoWidth ?? 1;\r
      const baseHeight = details.videoHeight ?? 1;\r
      const overlayXPct = (OVERLAY_MARGIN_PX / baseWidth) * 100;\r
      const overlayYPct = (OVERLAY_MARGIN_PX / baseHeight) * 100;\r
\r
      composer.updateMedia(overlayGuid, {\r
        overlayX: overlayXPct,\r
        overlayY: overlayYPct,\r
        overlayWidth: OVERLAY_SIZE_PCT,\r
        overlayHeight: OVERLAY_SIZE_PCT,\r
        videoAudioVolume: 0,\r
      });\r
\r
      statusBar.setProgress(0, 'Exporting');\r
      const blob = await runExport(composer, (p) =>\r
        statusBar.setProgress(\r
          p.percentage,\r
          \`Exporting segment \${p.currentSegment}/\${p.totalSegments}\`\r
        )\r
      );\r
\r
      const fileName = outputFileNameFor(composer, 'video-overlay');\r
      downloadBlob(blob, fileName);\r
      statusBar.setStatus(\r
        \`Done. Saved \${fileName} (\${(blob.size / 1024 / 1024).toFixed(2)} MB).\`\r
      );\r
    } catch (err) {\r
      statusBar.setError(\`Export failed: \${(err as Error).message}\`);\r
    } finally {\r
      debugLog.stop();\r
      exportBtn.disabled = false;\r
    }\r
  });\r
}\r
`,ar=`/**\r
 * Scenario 3 — Custom audio replacement.\r
 */\r
\r
import { VideolabComposer } from '@videolab/core';\r
import type { VideoDetails } from '@videolab/core';\r
import { createDebugLog } from '../components/debugLog';\r
import { createStatusBar } from '../components/statusBar';\r
import {\r
  downloadBlob,\r
  formatMs,\r
  loadVideoMetadata,\r
  outputFileNameFor,\r
  runExport,\r
} from '../util';\r
\r
async function probeAudioDurationMs(file: File): Promise<number> {\r
  return new Promise((resolve, reject) => {\r
    const url = URL.createObjectURL(file);\r
    const audio = new Audio();\r
    audio.preload = 'metadata';\r
    audio.src = url;\r
    audio.addEventListener('loadedmetadata', () => {\r
      URL.revokeObjectURL(url);\r
      resolve(Math.round(audio.duration * 1000));\r
    });\r
    audio.addEventListener('error', () => {\r
      URL.revokeObjectURL(url);\r
      reject(new Error(\`Failed to read audio duration for \${file.name}\`));\r
    });\r
  });\r
}\r
\r
export function renderAudioScenario(host: HTMLElement): void {\r
  host.innerHTML = \`\r
    <p class="desc">\r
      Mutes the video's original audio track and replaces it with a\r
      supplied audio file.\r
    </p>\r
\r
    <div class="field">\r
      <label for="aud-video">Video file</label>\r
      <input type="file" id="aud-video" accept="video/*" />\r
      <div class="file-name" id="aud-video-meta">No video loaded.</div>\r
    </div>\r
\r
    <div class="field">\r
      <label for="aud-audio">Audio file</label>\r
      <input type="file" id="aud-audio" accept="audio/*" />\r
      <div class="file-name" id="aud-audio-meta">No audio loaded.</div>\r
    </div>\r
\r
    <button class="action" id="aud-export" disabled>Export with new audio</button>\r
  \`;\r
\r
  const statusBar = createStatusBar();\r
  const debugLog = createDebugLog();\r
  host.appendChild(statusBar.element);\r
  host.appendChild(debugLog.element);\r
\r
  let videoFile: File | null = null;\r
  let videoDetails: VideoDetails | null = null;\r
  let audioFile: File | null = null;\r
  let audioDurationMs = 0;\r
\r
  const videoInput = host.querySelector<HTMLInputElement>('#aud-video')!;\r
  const audioInput = host.querySelector<HTMLInputElement>('#aud-audio')!;\r
  const videoMeta = host.querySelector<HTMLDivElement>('#aud-video-meta')!;\r
  const audioMeta = host.querySelector<HTMLDivElement>('#aud-audio-meta')!;\r
  const exportBtn = host.querySelector<HTMLButtonElement>('#aud-export')!;\r
\r
  function refreshButton(): void {\r
    exportBtn.disabled = !(videoFile && videoDetails && audioFile);\r
  }\r
\r
  videoInput.addEventListener('change', async () => {\r
    const picked = videoInput.files?.[0];\r
    if (!picked) return;\r
    videoFile = picked;\r
    videoMeta.textContent = \`Loading \${picked.name}…\`;\r
    try {\r
      videoDetails = await loadVideoMetadata(picked);\r
      videoMeta.textContent = \`\${picked.name} — \${videoDetails.videoWidth}×\${videoDetails.videoHeight}, \${formatMs(\r
        videoDetails.duration\r
      )}\`;\r
    } catch (err) {\r
      videoMeta.textContent = \`Failed to read video: \${(err as Error).message}\`;\r
      videoFile = null;\r
      videoDetails = null;\r
    }\r
    refreshButton();\r
  });\r
\r
  audioInput.addEventListener('change', async () => {\r
    const picked = audioInput.files?.[0];\r
    if (!picked) {\r
      audioFile = null;\r
      audioDurationMs = 0;\r
      audioMeta.textContent = 'No audio loaded.';\r
    } else {\r
      audioFile = picked;\r
      audioMeta.textContent = \`Loading \${picked.name}…\`;\r
      try {\r
        audioDurationMs = await probeAudioDurationMs(picked);\r
        audioMeta.textContent = \`\${picked.name} — \${formatMs(audioDurationMs)}\`;\r
      } catch (err) {\r
        audioMeta.textContent = \`Failed to read audio: \${(err as Error).message}\`;\r
        audioFile = null;\r
        audioDurationMs = 0;\r
      }\r
    }\r
    refreshButton();\r
  });\r
\r
  exportBtn.addEventListener('click', async () => {\r
    if (!videoFile || !videoDetails || !audioFile) return;\r
    exportBtn.disabled = true;\r
    debugLog.start();\r
    statusBar.setStatus('Building composition…');\r
    try {\r
      // ============================================================\r
      //  This is where the magic begins\r
      // ============================================================\r
      const composer = new VideolabComposer('Custom audio sample');\r
\r
      // Add the source video to the timeline.\r
      const videoGuid = composer.addVideoMedia(\r
        videoFile.name,\r
        videoFile.size,\r
        0,\r
        videoDetails.duration,\r
        videoDetails,\r
        videoFile,\r
        videoFile.type || 'video/mp4'\r
      );\r
      // Mute the source video's audio so only the custom audio plays.\r
      composer.updateMedia(videoGuid, { videoAudioVolume: 0 });\r
\r
      const audioDuration = Math.min(audioDurationMs, videoDetails.duration);\r
      // Add the user's audio file as a standalone audio track.\r
      composer.addAudioMedia(\r
        audioFile.name,\r
        audioFile.size,\r
        audioFile,\r
        /* startTimeMs */ 0,\r
        audioDuration,\r
        /* maxDurationMs */ audioDurationMs,\r
        /* volume */ 100,\r
        /* zIndex */ 0,\r
        audioFile.type || 'audio/wav'\r
      );\r
\r
      statusBar.setProgress(0, 'Exporting');\r
      const blob = await runExport(composer, (p) =>\r
        statusBar.setProgress(p.percentage, \`Exporting segment \${p.currentSegment}/\${p.totalSegments}\`)\r
      );\r
\r
      const fileName = outputFileNameFor(composer, 'custom-audio');\r
      downloadBlob(blob, fileName);\r
      statusBar.setStatus(\`Done. Saved \${fileName} (\${(blob.size / 1024 / 1024).toFixed(2)} MB).\`);\r
    } catch (err) {\r
      statusBar.setError(\`Export failed: \${(err as Error).message}\`);\r
    } finally {\r
      debugLog.stop();\r
      exportBtn.disabled = false;\r
    }\r
  });\r
}\r
`,or=`/**\r
 * Scenario 4 — Video stitching.\r
 */\r
\r
import { VideolabComposer } from '@videolab/core';\r
import type { VideoDetails } from '@videolab/core';\r
import { createDebugLog } from '../components/debugLog';\r
import { createStatusBar } from '../components/statusBar';\r
import {\r
  downloadBlob,\r
  formatMs,\r
  loadVideoMetadata,\r
  outputFileNameFor,\r
  runExport,\r
} from '../util';\r
\r
interface VideoSlot {\r
  file: File | null;\r
  details: VideoDetails | null;\r
}\r
\r
export function renderStitchScenario(host: HTMLElement): void {\r
  host.innerHTML = \`\r
    <p class="desc">\r
      Concatenates two videos end-to-end onto a single timeline.\r
    </p>\r
\r
    <div class="field">\r
      <label for="st-video-1">First video</label>\r
      <input type="file" id="st-video-1" accept="video/*" />\r
      <div class="file-name" id="st-video-1-meta">No file loaded.</div>\r
    </div>\r
\r
    <div class="field">\r
      <label for="st-video-2">Second video</label>\r
      <input type="file" id="st-video-2" accept="video/*" />\r
      <div class="file-name" id="st-video-2-meta">No file loaded.</div>\r
    </div>\r
\r
    <button class="action" id="st-export" disabled>Export stitched video</button>\r
  \`;\r
\r
  const statusBar = createStatusBar();\r
  const debugLog = createDebugLog();\r
  host.appendChild(statusBar.element);\r
  host.appendChild(debugLog.element);\r
\r
  const slots: [VideoSlot, VideoSlot] = [\r
    { file: null, details: null },\r
    { file: null, details: null },\r
  ];\r
\r
  const exportBtn = host.querySelector<HTMLButtonElement>('#st-export')!;\r
\r
  function refreshButton(): void {\r
    exportBtn.disabled = !slots.every((s) => s.file && s.details);\r
  }\r
\r
  function wireSlot(index: 0 | 1): void {\r
    const input = host.querySelector<HTMLInputElement>(\`#st-video-\${index + 1}\`)!;\r
    const meta = host.querySelector<HTMLDivElement>(\`#st-video-\${index + 1}-meta\`)!;\r
    input.addEventListener('change', async () => {\r
      const picked = input.files?.[0];\r
      if (!picked) return;\r
      slots[index].file = picked;\r
      meta.textContent = \`Loading \${picked.name}…\`;\r
      try {\r
        slots[index].details = await loadVideoMetadata(picked);\r
        const d = slots[index].details!;\r
        meta.textContent = \`\${picked.name} — \${d.videoWidth}×\${d.videoHeight}, \${formatMs(d.duration)}\`;\r
      } catch (err) {\r
        meta.textContent = \`Failed to read video: \${(err as Error).message}\`;\r
        slots[index].file = null;\r
        slots[index].details = null;\r
      }\r
      refreshButton();\r
    });\r
  }\r
  wireSlot(0);\r
  wireSlot(1);\r
\r
  exportBtn.addEventListener('click', async () => {\r
    if (!slots.every((s) => s.file && s.details)) return;\r
    exportBtn.disabled = true;\r
    debugLog.start();\r
    statusBar.setStatus('Building composition…');\r
    try {\r
      // ============================================================\r
      //  This is where the magic begins\r
      // ============================================================\r
      const composer = new VideolabComposer('Stitch sample');\r
\r
      let cursor = 0;\r
      for (const slot of slots) {\r
        const file = slot.file!;\r
        const details = slot.details!;\r
        // Append this clip to the timeline starting at the cursor.\r
        composer.addVideoMedia(\r
          file.name,\r
          file.size,\r
          cursor,\r
          details.duration,\r
          details,\r
          file,\r
          file.type || 'video/mp4'\r
        );\r
        cursor += details.duration;\r
      }\r
\r
      statusBar.setProgress(0, 'Exporting');\r
      const blob = await runExport(composer, (p) =>\r
        statusBar.setProgress(p.percentage, \`Exporting segment \${p.currentSegment}/\${p.totalSegments}\`)\r
      );\r
\r
      const fileName = outputFileNameFor(composer, 'stitched');\r
      downloadBlob(blob, fileName);\r
      statusBar.setStatus(\`Done. Saved \${fileName} (\${(blob.size / 1024 / 1024).toFixed(2)} MB).\`);\r
    } catch (err) {\r
      statusBar.setError(\`Export failed: \${(err as Error).message}\`);\r
    } finally {\r
      debugLog.stop();\r
      exportBtn.disabled = false;\r
    }\r
  });\r
}\r
`,nr=`/**\r
 * Scenario 5 — Transitions.\r
 *\r
 * Loads a single video and applies an optional "start" transition (FadeIn,\r
 * WipeDownIn, …) at the head and an optional "end" transition (FadeOut,\r
 * WipeUpOut, …) at the tail. The transition duration is fixed at 1 second.\r
 */\r
\r
import { VideolabComposer } from '@videolab/core';\r
import type { TransitionType, VideoDetails } from '@videolab/core';\r
import { createDebugLog } from '../components/debugLog';\r
import { createStatusBar } from '../components/statusBar';\r
import {\r
  downloadBlob,\r
  formatMs,\r
  loadVideoMetadata,\r
  outputFileNameFor,\r
  runExport,\r
} from '../util';\r
\r
const START_TRANSITIONS: TransitionType[] = [\r
  'FadeIn',\r
  'WipeDownIn',\r
  'WipeUpIn',\r
  'WipeLeftIn',\r
  'WipeRightIn',\r
  'ExplodeIn',\r
];\r
\r
const END_TRANSITIONS: TransitionType[] = [\r
  'FadeOut',\r
  'WipeDownOut',\r
  'WipeUpOut',\r
  'WipeLeftOut',\r
  'WipeRightOut',\r
  'ImplodeOut',\r
];\r
\r
const DEFAULT_TRANSITION_DURATION_MS = 2000;\r
const MIN_TRANSITION_DURATION_MS = 250;\r
const MAX_TRANSITION_DURATION_MS = 10000;\r
\r
function buildOptions(values: readonly string[]): string {\r
  return [\r
    '<option value="">(none)</option>',\r
    ...values.map((v) => \`<option value="\${v}">\${v}</option>\`),\r
  ].join('');\r
}\r
\r
export function renderTransitionsScenario(host: HTMLElement): void {\r
  host.innerHTML = \`\r
    <p class="desc">\r
      Applies optional start and end transitions to a single video. Use the\r
      slider next to each transition to set its duration\r
      (\${MIN_TRANSITION_DURATION_MS / 1000}s to \${MAX_TRANSITION_DURATION_MS / 1000}s).\r
    </p>\r
\r
    <div class="field">\r
      <label for="tr-file">Video file</label>\r
      <input type="file" id="tr-file" accept="video/*" />\r
      <div class="file-name" id="tr-meta">No file loaded.</div>\r
    </div>\r
\r
    <div class="field">\r
      <label for="tr-start">Start transition</label>\r
      <div class="transition-row">\r
        <select id="tr-start">\${buildOptions(START_TRANSITIONS)}</select>\r
        <input type="range" id="tr-start-duration"\r
          min="\${MIN_TRANSITION_DURATION_MS}" max="\${MAX_TRANSITION_DURATION_MS}"\r
          step="250" value="\${DEFAULT_TRANSITION_DURATION_MS}" />\r
        <span class="range-value" id="tr-start-duration-value">\${(DEFAULT_TRANSITION_DURATION_MS / 1000).toFixed(2)}s</span>\r
      </div>\r
    </div>\r
\r
    <div class="field">\r
      <label for="tr-end">End transition</label>\r
      <div class="transition-row">\r
        <select id="tr-end">\${buildOptions(END_TRANSITIONS)}</select>\r
        <input type="range" id="tr-end-duration"\r
          min="\${MIN_TRANSITION_DURATION_MS}" max="\${MAX_TRANSITION_DURATION_MS}"\r
          step="250" value="\${DEFAULT_TRANSITION_DURATION_MS}" />\r
        <span class="range-value" id="tr-end-duration-value">\${(DEFAULT_TRANSITION_DURATION_MS / 1000).toFixed(2)}s</span>\r
      </div>\r
    </div>\r
\r
    <button class="action" id="tr-export" disabled>Export with transitions</button>\r
  \`;\r
\r
  const statusBar = createStatusBar();\r
  const debugLog = createDebugLog();\r
  host.appendChild(statusBar.element);\r
  host.appendChild(debugLog.element);\r
\r
  let file: File | null = null;\r
  let details: VideoDetails | null = null;\r
\r
  const fileInput = host.querySelector<HTMLInputElement>('#tr-file')!;\r
  const meta = host.querySelector<HTMLDivElement>('#tr-meta')!;\r
  const startSelect = host.querySelector<HTMLSelectElement>('#tr-start')!;\r
  const endSelect = host.querySelector<HTMLSelectElement>('#tr-end')!;\r
  const startDuration = host.querySelector<HTMLInputElement>('#tr-start-duration')!;\r
  const startDurationValue = host.querySelector<HTMLSpanElement>('#tr-start-duration-value')!;\r
  const endDuration = host.querySelector<HTMLInputElement>('#tr-end-duration')!;\r
  const endDurationValue = host.querySelector<HTMLSpanElement>('#tr-end-duration-value')!;\r
  const exportBtn = host.querySelector<HTMLButtonElement>('#tr-export')!;\r
\r
  const formatSeconds = (ms: number) => \`\${(ms / 1000).toFixed(2)}s\`;\r
  const clampDuration = (raw: string): number => {\r
    const parsed = Number.parseInt(raw, 10);\r
    if (!Number.isFinite(parsed)) return DEFAULT_TRANSITION_DURATION_MS;\r
    return Math.min(\r
      MAX_TRANSITION_DURATION_MS,\r
      Math.max(MIN_TRANSITION_DURATION_MS, parsed)\r
    );\r
  };\r
  startDuration.addEventListener('input', () => {\r
    startDurationValue.textContent = formatSeconds(clampDuration(startDuration.value));\r
  });\r
  endDuration.addEventListener('input', () => {\r
    endDurationValue.textContent = formatSeconds(clampDuration(endDuration.value));\r
  });\r
\r
  fileInput.addEventListener('change', async () => {\r
    const picked = fileInput.files?.[0];\r
    if (!picked) return;\r
    file = picked;\r
    meta.textContent = \`Loading \${picked.name}…\`;\r
    try {\r
      details = await loadVideoMetadata(picked);\r
      meta.textContent = \`\${picked.name} — \${details.videoWidth}×\${details.videoHeight}, \${formatMs(\r
        details.duration\r
      )}\`;\r
      exportBtn.disabled = false;\r
    } catch (err) {\r
      meta.textContent = \`Failed to read video: \${(err as Error).message}\`;\r
      exportBtn.disabled = true;\r
    }\r
  });\r
\r
  exportBtn.addEventListener('click', async () => {\r
    if (!file || !details) return;\r
    exportBtn.disabled = true;\r
    debugLog.start();\r
    statusBar.setStatus('Building composition…');\r
    try {\r
      // ============================================================\r
      //  This is where the magic begins\r
      // ============================================================\r
      const composer = new VideolabComposer('Transitions sample');\r
\r
      // Add the source video, full length, to the timeline.\r
      composer.addVideoMedia(\r
        file.name,\r
        file.size,\r
        0,\r
        details.duration,\r
        details,\r
        file,\r
        file.type || 'video/mp4'\r
      );\r
\r
      // Attach the chosen transitions. \`addTransition\` figures out the\r
      // correct anchor time on the parent video for start vs end kinds, so\r
      // we can pass time 0 for both and it does the right thing.\r
      const startKind = startSelect.value as TransitionType | '';\r
      const endKind = endSelect.value as TransitionType | '';\r
      if (startKind) {\r
        composer.addTransition(startKind, 0, clampDuration(startDuration.value));\r
      }\r
      if (endKind) {\r
        composer.addTransition(endKind, 0, clampDuration(endDuration.value));\r
      }\r
\r
      statusBar.setProgress(0, 'Exporting');\r
      const blob = await runExport(composer, (p) =>\r
        statusBar.setProgress(p.percentage, \`Exporting segment \${p.currentSegment}/\${p.totalSegments}\`)\r
      );\r
\r
      const fileName = outputFileNameFor(composer, 'transitions');\r
      downloadBlob(blob, fileName);\r
      statusBar.setStatus(\`Done. Saved \${fileName} (\${(blob.size / 1024 / 1024).toFixed(2)} MB).\`);\r
    } catch (err) {\r
      statusBar.setError(\`Export failed: \${(err as Error).message}\`);\r
    } finally {\r
      debugLog.stop();\r
      exportBtn.disabled = false;\r
    }\r
  });\r
}\r
`,dr=`/**\r
 * Scenario 6 — Titles.\r
 *\r
 * Overlays an animated title on top of a single video. The title is a\r
 * transparent-background title card placed at time 0 with a higher\r
 * z-index than the video, so it renders over the first half of the\r
 * playback.\r
 */\r
\r
import { VideolabComposer } from '@videolab/core';\r
import type { TitleAnimationType, TitleConfig, VideoDetails } from '@videolab/core';\r
import { createDebugLog } from '../components/debugLog';\r
import { createStatusBar } from '../components/statusBar';\r
import {\r
  downloadBlob,\r
  formatMs,\r
  loadVideoMetadata,\r
  outputFileNameFor,\r
  runExport,\r
} from '../util';\r
\r
const TITLE_ANIMATIONS: TitleAnimationType[] = [\r
  'none',\r
  'topDown',\r
  'bottomUp',\r
  'fromLeft',\r
  'fromRight',\r
  'perspectiveCrawl',\r
  'captionsTop',\r
  'captionsMiddle',\r
  'captionsBottom',\r
];\r
\r
function buildAnimationOptions(): string {\r
  return TITLE_ANIMATIONS.map(\r
    (v) => \`<option value="\${v}">\${v}</option>\`\r
  ).join('');\r
}\r
\r
export function renderTitlesScenario(host: HTMLElement): void {\r
  host.innerHTML = \`\r
    <p class="desc">\r
      Overlays an animated title on top of the video for the first half of\r
      its duration. The title card has a transparent background so the\r
      video shows through.\r
    </p>\r
\r
    <div class="field">\r
      <label for="ti-text">Title text</label>\r
      <textarea id="ti-text" rows="3" placeholder="Enter title text…">Hello, world</textarea>\r
    </div>\r
\r
    <div class="field">\r
      <label for="ti-animation">Animation</label>\r
      <select id="ti-animation">\${buildAnimationOptions()}</select>\r
    </div>\r
\r
    <div class="field">\r
      <label for="ti-file">Video file</label>\r
      <input type="file" id="ti-file" accept="video/*" />\r
      <div class="file-name" id="ti-meta">No file loaded.</div>\r
    </div>\r
\r
    <button class="action" id="ti-export" disabled>Export with title</button>\r
  \`;\r
\r
  const statusBar = createStatusBar();\r
  const debugLog = createDebugLog();\r
  host.appendChild(statusBar.element);\r
  host.appendChild(debugLog.element);\r
\r
  let file: File | null = null;\r
  let details: VideoDetails | null = null;\r
\r
  const textInput = host.querySelector<HTMLTextAreaElement>('#ti-text')!;\r
  const animationSelect = host.querySelector<HTMLSelectElement>('#ti-animation')!;\r
  const fileInput = host.querySelector<HTMLInputElement>('#ti-file')!;\r
  const meta = host.querySelector<HTMLDivElement>('#ti-meta')!;\r
  const exportBtn = host.querySelector<HTMLButtonElement>('#ti-export')!;\r
\r
  fileInput.addEventListener('change', async () => {\r
    const picked = fileInput.files?.[0];\r
    if (!picked) return;\r
    file = picked;\r
    meta.textContent = \`Loading \${picked.name}…\`;\r
    try {\r
      details = await loadVideoMetadata(picked);\r
      meta.textContent = \`\${picked.name} — \${details.videoWidth}×\${details.videoHeight}, \${formatMs(\r
        details.duration\r
      )}\`;\r
      exportBtn.disabled = false;\r
    } catch (err) {\r
      meta.textContent = \`Failed to read video: \${(err as Error).message}\`;\r
      exportBtn.disabled = true;\r
    }\r
  });\r
\r
  exportBtn.addEventListener('click', async () => {\r
    if (!file || !details) return;\r
    exportBtn.disabled = true;\r
    debugLog.start();\r
    statusBar.setStatus('Building composition…');\r
    try {\r
      // ============================================================\r
      //  This is where the magic begins\r
      // ============================================================\r
      const composer = new VideolabComposer('Titles sample');\r
\r
      // Add the video FIRST so the title's auto-computed z-index lands\r
      // above it (computeAutoZIndex returns max(peers.zIndex)+1 on overlap).\r
      composer.addVideoMedia(\r
        file.name,\r
        file.size,\r
        0,\r
        details.duration,\r
        details,\r
        file,\r
        file.type || 'video/mp4'\r
      );\r
\r
      const titleConfig: TitleConfig = {\r
        text: textInput.value || 'Title',\r
        font: 'sans-serif',\r
        fontSize: 72,\r
        backgroundColor: 'transparent',\r
        textColor: '#ffffff',\r
        animation: animationSelect.value as TitleAnimationType,\r
        textAlign: 'center',\r
        bold: true,\r
        italic: false,\r
        strikethrough: false,\r
        shadowEnabled: false,\r
        shadowOffset: 0,\r
        shadowColor: '#000000',\r
      };\r
\r
      const titleDurationMs = Math.floor(details.duration / 2);\r
      // Add the title card over the first half of the video.\r
      composer.addTitleMedia('Title card', 0, titleDurationMs, titleConfig);\r
\r
      statusBar.setProgress(0, 'Exporting');\r
      const blob = await runExport(composer, (p) =>\r
        statusBar.setProgress(p.percentage, \`Exporting segment \${p.currentSegment}/\${p.totalSegments}\`)\r
      );\r
\r
      const fileName = outputFileNameFor(composer, 'titles');\r
      downloadBlob(blob, fileName);\r
      statusBar.setStatus(\`Done. Saved \${fileName} (\${(blob.size / 1024 / 1024).toFixed(2)} MB).\`);\r
    } catch (err) {\r
      statusBar.setError(\`Export failed: \${(err as Error).message}\`);\r
    } finally {\r
      debugLog.stop();\r
      exportBtn.disabled = false;\r
    }\r
  });\r
}\r
`,lr=`/**\r
 * Scenario — Bleeps.\r
 *\r
 * Pick a video, select a start/end window, and bleep that window's audio.\r
 * The original video plays end-to-end. Within the selected window the audio\r
 * is either replaced with silence ("silent") or a censor tone ("tone").\r
 */\r
\r
import { VideolabComposer } from '@videolab/core';\r
import type { BleepKind, VideoDetails } from '@videolab/core';\r
import { createDebugLog } from '../components/debugLog';\r
import { createStatusBar } from '../components/statusBar';\r
import { createVideoPicker } from '../components/videoPicker';\r
import { createTimeRangeSlider } from '../components/timeRangeSlider';\r
import { downloadBlob, outputFileNameFor, runExport } from '../util';\r
\r
export function renderBleepsScenario(host: HTMLElement): void {\r
  host.innerHTML = \`\r
    <p class="desc">\r
      Mutes or replaces a window of the video's audio with a censor tone.\r
      The video plays through unchanged; only the selected range of the\r
      audio track is replaced.\r
    </p>\r
  \`;\r
\r
  let videoFile: File | null = null;\r
  let videoDetails: VideoDetails | null = null;\r
\r
  const picker = createVideoPicker({\r
    label: 'Video file',\r
    idPrefix: 'bleep',\r
    onChange: (file, details) => {\r
      videoFile = file;\r
      videoDetails = details;\r
      if (details) {\r
        range.setDuration(details.duration);\r
        range.setDisabled(false);\r
      } else {\r
        range.setDuration(0);\r
        range.setDisabled(true);\r
      }\r
      refreshButton();\r
    },\r
  });\r
  host.appendChild(picker.element);\r
\r
  const kindField = document.createElement('div');\r
  kindField.className = 'field';\r
  kindField.innerHTML = \`\r
    <label for="bleep-kind">Bleep kind</label>\r
    <select id="bleep-kind">\r
      <option value="tone">Tone (high-pitched censor)</option>\r
      <option value="silent">Silent</option>\r
    </select>\r
  \`;\r
  host.appendChild(kindField);\r
  const kindSelect = kindField.querySelector<HTMLSelectElement>('#bleep-kind')!;\r
\r
  const range = createTimeRangeSlider({\r
    startLabel: 'Bleep start',\r
    endLabel: 'Bleep end',\r
    onChange: () => refreshButton(),\r
  });\r
  range.setDisabled(true);\r
  host.appendChild(range.element);\r
\r
  const exportBtn = document.createElement('button');\r
  exportBtn.className = 'action';\r
  exportBtn.textContent = 'Export with bleep';\r
  exportBtn.disabled = true;\r
  host.appendChild(exportBtn);\r
\r
  const statusBar = createStatusBar();\r
  const debugLog = createDebugLog();\r
  host.appendChild(statusBar.element);\r
  host.appendChild(debugLog.element);\r
\r
  function refreshButton(): void {\r
    exportBtn.disabled = !(videoFile && videoDetails && range.endMs > range.startMs);\r
  }\r
\r
  exportBtn.addEventListener('click', async () => {\r
    if (!videoFile || !videoDetails) return;\r
    exportBtn.disabled = true;\r
    debugLog.start();\r
    statusBar.setStatus('Building composition…');\r
    try {\r
      // ============================================================\r
      //  This is where the magic begins\r
      // ============================================================\r
      const composer = new VideolabComposer('Bleeps sample');\r
      // Add the source video to the timeline.\r
      const videoGuid = composer.addVideoMedia(\r
        videoFile.name,\r
        videoFile.size,\r
        0,\r
        videoDetails.duration,\r
        videoDetails,\r
        videoFile,\r
        videoFile.type || 'video/mp4'\r
      );\r
\r
      // Bleep startTime is parent-relative; with trimStartMs=0 it equals\r
      // the wall-clock position on the source video.\r
      composer.addBleep(\r
        videoGuid,\r
        kindSelect.value as BleepKind,\r
        range.startMs,\r
        range.endMs - range.startMs\r
      );\r
\r
      statusBar.setProgress(0, 'Exporting');\r
      const blob = await runExport(composer, (p) =>\r
        statusBar.setProgress(p.percentage, \`Exporting segment \${p.currentSegment}/\${p.totalSegments}\`)\r
      );\r
\r
      const fileName = outputFileNameFor(composer, 'bleeped');\r
      downloadBlob(blob, fileName);\r
      statusBar.setStatus(\`Done. Saved \${fileName} (\${(blob.size / 1024 / 1024).toFixed(2)} MB).\`);\r
    } catch (err) {\r
      statusBar.setError(\`Export failed: \${(err as Error).message}\`);\r
    } finally {\r
      debugLog.stop();\r
      exportBtn.disabled = false;\r
    }\r
  });\r
}\r
`,cr=`/**\r
 * Scenario — Filters.\r
 *\r
 * Pick a video, choose one of the library's \`VideoFilterType\` values from\r
 * a dropdown, and export the video with the filter applied. The filter is\r
 * applied during compositing via the CSS filter pipeline.\r
 */\r
\r
import { VideolabComposer } from '@videolab/core';\r
import type { VideoDetails, VideoFilterType } from '@videolab/core';\r
import { createDebugLog } from '../components/debugLog';\r
import { createStatusBar } from '../components/statusBar';\r
import { createVideoPicker } from '../components/videoPicker';\r
import { downloadBlob, outputFileNameFor, runExport } from '../util';\r
\r
const FILTER_OPTIONS: Array<{ value: VideoFilterType; label: string }> = [\r
  { value: 'BlackAndWhite', label: 'Black & White' },\r
  { value: 'Brightness', label: 'Brightness' },\r
  { value: 'Contrast', label: 'Contrast' },\r
  { value: 'CoolTone', label: 'Cool Tone' },\r
  { value: 'Dreamy', label: 'Dreamy' },\r
  { value: 'HighContrastBW', label: 'High Contrast B&W' },\r
  { value: 'HueRotate', label: 'Hue Rotate' },\r
  { value: 'Invert', label: 'Invert' },\r
  { value: 'Saturate', label: 'Saturate' },\r
  { value: 'Sepia', label: 'Sepia' },\r
  { value: 'Vintage', label: 'Vintage' },\r
  { value: 'WarmTone', label: 'Warm Tone' },\r
  { value: 'Blur-50' as VideoFilterType, label: 'Blur' },\r
  { value: 'TintRed-60' as VideoFilterType, label: 'Tint (Red)' },\r
  { value: 'TintGreen-60' as VideoFilterType, label: 'Tint (Green)' },\r
  { value: 'TintBlue-60' as VideoFilterType, label: 'Tint (Blue)' },\r
];\r
\r
export function renderFiltersScenario(host: HTMLElement): void {\r
  host.innerHTML = \`\r
    <p class="desc">\r
      Applies a single video filter to the source and re-exports.\r
    </p>\r
  \`;\r
\r
  let videoFile: File | null = null;\r
  let videoDetails: VideoDetails | null = null;\r
\r
  const picker = createVideoPicker({\r
    label: 'Video file',\r
    idPrefix: 'flt',\r
    onChange: (file, details) => {\r
      videoFile = file;\r
      videoDetails = details;\r
      exportBtn.disabled = !(file && details);\r
    },\r
  });\r
  host.appendChild(picker.element);\r
\r
  const filterField = document.createElement('div');\r
  filterField.className = 'field';\r
  filterField.innerHTML = \`\r
    <label for="flt-select">Filter</label>\r
    <select id="flt-select">\r
      \${FILTER_OPTIONS.map(\r
        (o) => \`<option value="\${o.value}">\${o.label}</option>\`\r
      ).join('')}\r
    </select>\r
  \`;\r
  host.appendChild(filterField);\r
  const filterSelect = filterField.querySelector<HTMLSelectElement>('#flt-select')!;\r
\r
  const exportBtn = document.createElement('button');\r
  exportBtn.className = 'action';\r
  exportBtn.textContent = 'Export with filter';\r
  exportBtn.disabled = true;\r
  host.appendChild(exportBtn);\r
\r
  const statusBar = createStatusBar();\r
  const debugLog = createDebugLog();\r
  host.appendChild(statusBar.element);\r
  host.appendChild(debugLog.element);\r
\r
  exportBtn.addEventListener('click', async () => {\r
    if (!videoFile || !videoDetails) return;\r
    exportBtn.disabled = true;\r
    debugLog.start();\r
    statusBar.setStatus('Building composition…');\r
    try {\r
      // ============================================================\r
      //  This is where the magic begins\r
      // ============================================================\r
      const composer = new VideolabComposer('Filters sample');\r
      // Add the source video to the timeline.\r
      const videoGuid = composer.addVideoMedia(\r
        videoFile.name,\r
        videoFile.size,\r
        0,\r
        videoDetails.duration,\r
        videoDetails,\r
        videoFile,\r
        videoFile.type || 'video/mp4'\r
      );\r
      // Apply the selected visual filter to the video.\r
      composer.updateMedia(videoGuid, {\r
        filters: [filterSelect.value as VideoFilterType],\r
      });\r
\r
      statusBar.setProgress(0, 'Exporting');\r
      const blob = await runExport(composer, (p) =>\r
        statusBar.setProgress(p.percentage, \`Exporting segment \${p.currentSegment}/\${p.totalSegments}\`)\r
      );\r
\r
      const fileName = outputFileNameFor(composer, 'filtered');\r
      downloadBlob(blob, fileName);\r
      statusBar.setStatus(\`Done. Saved \${fileName} (\${(blob.size / 1024 / 1024).toFixed(2)} MB).\`);\r
    } catch (err) {\r
      statusBar.setError(\`Export failed: \${(err as Error).message}\`);\r
    } finally {\r
      debugLog.stop();\r
      exportBtn.disabled = false;\r
    }\r
  });\r
}\r
`,hr=`/**\r
 * Scenario — Freeze frame.\r
 *\r
 * Pick a video, choose a start time and a freeze duration. At the chosen\r
 * start time a single frame is captured from the source video and held on\r
 * screen for the requested duration. The original audio continues playing\r
 * through the freeze window; the underlying video is split into two\r
 * segments with the captured still frame inserted between them as a\r
 * title-card background image.\r
 */\r
\r
import { VideolabComposer } from '@videolab/core';\r
import type { TitleConfig, VideoDetails } from '@videolab/core';\r
import { createDebugLog } from '../components/debugLog';\r
import { createStatusBar } from '../components/statusBar';\r
import { createVideoPicker } from '../components/videoPicker';\r
import { createSlider } from '../components/slider';\r
import {\r
  downloadBlob,\r
  formatMs,\r
  outputFileNameFor,\r
  runExport,\r
} from '../util';\r
\r
async function loadVideoElement(file: File): Promise<HTMLVideoElement> {\r
  const url = URL.createObjectURL(file);\r
  const video = document.createElement('video');\r
  video.preload = 'auto';\r
  video.muted = true;\r
  video.src = url;\r
  await new Promise<void>((resolve, reject) => {\r
    video.addEventListener('loadeddata', () => resolve(), { once: true });\r
    video.addEventListener('error', () => reject(new Error('Failed to load video')), { once: true });\r
  });\r
  return video;\r
}\r
\r
function captureFrame(video: HTMLVideoElement, timeSec: number): Promise<Blob> {\r
  return new Promise((resolve, reject) => {\r
    const onSeeked = (): void => {\r
      video.removeEventListener('seeked', onSeeked);\r
      try {\r
        const canvas = document.createElement('canvas');\r
        canvas.width = video.videoWidth;\r
        canvas.height = video.videoHeight;\r
        const ctx = canvas.getContext('2d');\r
        if (!ctx) throw new Error('Failed to acquire 2D context');\r
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);\r
        canvas.toBlob((blob) => {\r
          if (blob) resolve(blob);\r
          else reject(new Error('Canvas toBlob returned null'));\r
        }, 'image/png');\r
      } catch (err) {\r
        reject(err);\r
      }\r
    };\r
    video.addEventListener('seeked', onSeeked);\r
    video.currentTime = timeSec;\r
  });\r
}\r
\r
export function renderFreezeScenario(host: HTMLElement): void {\r
  host.innerHTML = \`\r
    <p class="desc">\r
      Captures a single frame at the chosen start time and holds it on\r
      screen for the chosen duration. The video resumes after the freeze.\r
    </p>\r
  \`;\r
\r
  let videoFile: File | null = null;\r
  let videoDetails: VideoDetails | null = null;\r
\r
  const picker = createVideoPicker({\r
    label: 'Video file',\r
    idPrefix: 'fz',\r
    onChange: (file, details) => {\r
      videoFile = file;\r
      videoDetails = details;\r
      if (details) {\r
        startSlider.setRange(0, Math.max(0, details.duration - 100), 100);\r
        startSlider.setValue(Math.floor(details.duration / 2));\r
        startSlider.setDisabled(false);\r
        durationSlider.setDisabled(false);\r
        exportBtn.disabled = false;\r
      } else {\r
        startSlider.setDisabled(true);\r
        durationSlider.setDisabled(true);\r
        exportBtn.disabled = true;\r
      }\r
    },\r
  });\r
  host.appendChild(picker.element);\r
\r
  const startSlider = createSlider({\r
    label: 'Freeze start',\r
    min: 0,\r
    max: 0,\r
    step: 100,\r
    value: 0,\r
    format: formatMs,\r
  });\r
  startSlider.setDisabled(true);\r
  host.appendChild(startSlider.element);\r
\r
  const durationSlider = createSlider({\r
    label: 'Freeze duration (seconds)',\r
    min: 1,\r
    max: 10,\r
    step: 1,\r
    value: 2,\r
    format: (v) => \`\${v}s\`,\r
  });\r
  durationSlider.setDisabled(true);\r
  host.appendChild(durationSlider.element);\r
\r
  const exportBtn = document.createElement('button');\r
  exportBtn.className = 'action';\r
  exportBtn.textContent = 'Export with freeze';\r
  exportBtn.disabled = true;\r
  host.appendChild(exportBtn);\r
\r
  const statusBar = createStatusBar();\r
  const debugLog = createDebugLog();\r
  host.appendChild(statusBar.element);\r
  host.appendChild(debugLog.element);\r
\r
  exportBtn.addEventListener('click', async () => {\r
    if (!videoFile || !videoDetails) return;\r
    exportBtn.disabled = true;\r
    debugLog.start();\r
    const freezeStartMs = startSlider.value;\r
    const freezeDurationMs = durationSlider.value * 1000;\r
    const sourceDuration = videoDetails.duration;\r
\r
    let videoElement: HTMLVideoElement | null = null;\r
    try {\r
      statusBar.setStatus('Capturing freeze frame…');\r
      videoElement = await loadVideoElement(videoFile);\r
      const stillBlob = await captureFrame(videoElement, freezeStartMs / 1000);\r
      const stillFile = new File(\r
        [stillBlob],\r
        \`freeze-\${freezeStartMs}.png\`,\r
        { type: 'image/png' }\r
      );\r
\r
      statusBar.setStatus('Building composition…');\r
      // ============================================================\r
      //  This is where the magic begins\r
      // ============================================================\r
      const composer = new VideolabComposer('Freeze sample');\r
\r
      // First half of the source video, up to the freeze point.\r
      if (freezeStartMs > 0) {\r
        const firstGuid = composer.addVideoMedia(\r
          videoFile.name,\r
          videoFile.size,\r
          0,\r
          freezeStartMs,\r
          videoDetails,\r
          videoFile,\r
          videoFile.type || 'video/mp4'\r
        );\r
        // Trim the first segment to end exactly at the freeze point.\r
        composer.updateMedia(firstGuid, {\r
          trimStartMs: 0,\r
          durationMs: freezeStartMs,\r
        });\r
      }\r
\r
      // Freeze frame, held for freezeDurationMs via a title card whose\r
      // background image is the captured still. Empty text and a\r
      // transparent text layer mean nothing draws on top of the image.\r
      const titleConfig: TitleConfig = {\r
        text: '',\r
        font: 'sans-serif',\r
        fontSize: 48,\r
        backgroundColor: 'transparent',\r
        backgroundImageFile: stillFile,\r
        textColor: 'transparent',\r
        animation: 'none',\r
        textAlign: 'center',\r
        bold: false,\r
        italic: false,\r
        strikethrough: false,\r
        shadowEnabled: false,\r
        shadowOffset: 0,\r
        shadowColor: '#000000',\r
      };\r
      composer.addTitleMedia(\r
        'Freeze frame',\r
        freezeStartMs,\r
        freezeDurationMs,\r
        titleConfig\r
      );\r
\r
      // Remainder of the source video after the freeze, shifted forward\r
      // by the freeze duration.\r
      const remainderMs = sourceDuration - freezeStartMs;\r
      if (remainderMs > 0) {\r
        const tailGuid = composer.addVideoMedia(\r
          videoFile.name,\r
          videoFile.size,\r
          freezeStartMs + freezeDurationMs,\r
          remainderMs,\r
          videoDetails,\r
          videoFile,\r
          videoFile.type || 'video/mp4'\r
        );\r
        // Resume the source from the freeze point onward.\r
        composer.updateMedia(tailGuid, {\r
          trimStartMs: freezeStartMs,\r
          durationMs: remainderMs,\r
        });\r
      }\r
\r
      statusBar.setProgress(0, 'Exporting');\r
      const blob = await runExport(composer, (p) =>\r
        statusBar.setProgress(p.percentage, \`Exporting segment \${p.currentSegment}/\${p.totalSegments}\`)\r
      );\r
\r
      const fileName = outputFileNameFor(composer, 'frozen');\r
      downloadBlob(blob, fileName);\r
      statusBar.setStatus(\`Done. Saved \${fileName} (\${(blob.size / 1024 / 1024).toFixed(2)} MB).\`);\r
    } catch (err) {\r
      statusBar.setError(\`Export failed: \${(err as Error).message}\`);\r
    } finally {\r
      if (videoElement) {\r
        URL.revokeObjectURL(videoElement.src);\r
      }\r
      debugLog.stop();\r
      exportBtn.disabled = false;\r
    }\r
  });\r
}\r
`,mr=`/**\r
 * Scenario — Extract frames.\r
 *\r
 * Pick a video, choose a start/end window, and a frames-per-second rate.\r
 * Seeks the video element to each requested timestamp, captures the frame\r
 * to a canvas, and downloads each frame as a PNG. A live preview shows the\r
 * total number of frames that will be extracted for the current settings.\r
 *\r
 * Frame capture uses \`HTMLVideoElement.currentTime\` + canvas, the simplest\r
 * browser-native way to grab still frames from a File. The library's\r
 * lower-level frame decoding APIs are not used here.\r
 */\r
\r
import type { VideoDetails } from '@videolab/core';\r
import { createStatusBar } from '../components/statusBar';\r
import { createVideoPicker } from '../components/videoPicker';\r
import { createSlider } from '../components/slider';\r
import { createTimeRangeSlider } from '../components/timeRangeSlider';\r
import { downloadBlob, formatMs } from '../util';\r
\r
function captureFrameAt(video: HTMLVideoElement, timeSec: number): Promise<Blob> {\r
  return new Promise((resolve, reject) => {\r
    const onSeeked = (): void => {\r
      video.removeEventListener('seeked', onSeeked);\r
      video.removeEventListener('error', onError);\r
      try {\r
        const canvas = document.createElement('canvas');\r
        canvas.width = video.videoWidth;\r
        canvas.height = video.videoHeight;\r
        const ctx = canvas.getContext('2d');\r
        if (!ctx) throw new Error('Failed to acquire 2D context');\r
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);\r
        canvas.toBlob((blob) => {\r
          if (blob) resolve(blob);\r
          else reject(new Error('Canvas toBlob returned null'));\r
        }, 'image/png');\r
      } catch (err) {\r
        reject(err);\r
      }\r
    };\r
    const onError = (): void => {\r
      video.removeEventListener('seeked', onSeeked);\r
      video.removeEventListener('error', onError);\r
      reject(new Error('Video seek failed'));\r
    };\r
    video.addEventListener('seeked', onSeeked);\r
    video.addEventListener('error', onError);\r
    video.currentTime = timeSec;\r
  });\r
}\r
\r
async function loadVideoElement(file: File): Promise<HTMLVideoElement> {\r
  const url = URL.createObjectURL(file);\r
  const video = document.createElement('video');\r
  video.preload = 'auto';\r
  video.muted = true;\r
  video.src = url;\r
  await new Promise<void>((resolve, reject) => {\r
    video.addEventListener('loadeddata', () => resolve(), { once: true });\r
    video.addEventListener('error', () => reject(new Error('Failed to load video')), { once: true });\r
  });\r
  return video;\r
}\r
\r
/** Total frames captured between \`startMs\` and \`endMs\` (inclusive) at \`fps\`. */\r
function computeFrameCount(\r
  startMs: number,\r
  endMs: number,\r
  fps: number\r
): number {\r
  if (endMs <= startMs || fps <= 0) return 0;\r
  const spanSec = (endMs - startMs) / 1000;\r
  return Math.max(0, Math.floor(spanSec * fps) + 1);\r
}\r
\r
export function renderExtractScenario(host: HTMLElement): void {\r
  host.innerHTML = \`\r
    <p class="desc">\r
      Captures still frames between the chosen start and end times at the\r
      selected frame rate. Each frame is downloaded as an individual PNG.\r
    </p>\r
  \`;\r
\r
  let videoFile: File | null = null;\r
  let videoDetails: VideoDetails | null = null;\r
\r
  const picker = createVideoPicker({\r
    label: 'Video file',\r
    idPrefix: 'ex',\r
    onChange: (file, details) => {\r
      videoFile = file;\r
      videoDetails = details;\r
      if (details) {\r
        range.setDuration(details.duration);\r
        range.setDisabled(false);\r
        fpsSlider.setDisabled(false);\r
      } else {\r
        range.setDuration(0);\r
        range.setDisabled(true);\r
        fpsSlider.setDisabled(true);\r
      }\r
      refresh();\r
    },\r
  });\r
  host.appendChild(picker.element);\r
\r
  const range = createTimeRangeSlider({\r
    startLabel: 'Start time',\r
    endLabel: 'End time',\r
    onChange: () => refresh(),\r
  });\r
  range.setDisabled(true);\r
  host.appendChild(range.element);\r
\r
  const fpsSlider = createSlider({\r
    label: 'Frames per second',\r
    min: 1,\r
    max: 30,\r
    step: 1,\r
    value: 1,\r
    format: (v) => \`\${v} fps\`,\r
    onChange: () => refresh(),\r
  });\r
  fpsSlider.setDisabled(true);\r
  host.appendChild(fpsSlider.element);\r
\r
  const summary = document.createElement('div');\r
  summary.className = 'field file-name';\r
  summary.textContent = 'Select a video to begin.';\r
  host.appendChild(summary);\r
\r
  const extractBtn = document.createElement('button');\r
  extractBtn.className = 'action';\r
  extractBtn.textContent = 'Extract frames';\r
  extractBtn.disabled = true;\r
  host.appendChild(extractBtn);\r
\r
  const statusBar = createStatusBar();\r
  host.appendChild(statusBar.element);\r
\r
  function refresh(): void {\r
    if (!videoFile || !videoDetails) {\r
      summary.textContent = 'Select a video to begin.';\r
      extractBtn.disabled = true;\r
      return;\r
    }\r
    const count = computeFrameCount(range.startMs, range.endMs, fpsSlider.value);\r
    const spanMs = Math.max(0, range.endMs - range.startMs);\r
    summary.textContent =\r
      \`Will extract \${count} frame(s) from \${formatMs(range.startMs)} to \` +\r
      \`\${formatMs(range.endMs)} (\${(spanMs / 1000).toFixed(1)}s @ \${fpsSlider.value} fps).\`;\r
    extractBtn.disabled = count === 0;\r
  }\r
\r
  extractBtn.addEventListener('click', async () => {\r
    if (!videoFile || !videoDetails) return;\r
    extractBtn.disabled = true;\r
    const startMs = range.startMs;\r
    const endMs = range.endMs;\r
    const fps = fpsSlider.value;\r
    const total = computeFrameCount(startMs, endMs, fps);\r
    const intervalMs = 1000 / fps;\r
    const baseName = videoFile.name.replace(/\\.[^.]+$/, '');\r
\r
    statusBar.setStatus('Loading video for capture…');\r
    let video: HTMLVideoElement | null = null;\r
    try {\r
      video = await loadVideoElement(videoFile);\r
      for (let i = 0; i < total; i++) {\r
        const ms = Math.min(endMs, startMs + i * intervalMs);\r
        statusBar.setProgress(\r
          Math.round(((i + 1) / total) * 100),\r
          \`Capturing frame \${i + 1}/\${total} at \${formatMs(ms)}\`\r
        );\r
        const blob = await captureFrameAt(video, ms / 1000);\r
        const fileName = \`\${baseName}-frame-\${String(i + 1).padStart(4, '0')}.png\`;\r
        downloadBlob(blob, fileName);\r
      }\r
      statusBar.setStatus(\`Done. Extracted \${total} frame(s).\`);\r
    } catch (err) {\r
      statusBar.setError(\`Extract failed: \${(err as Error).message}\`);\r
    } finally {\r
      if (video) {\r
        URL.revokeObjectURL(video.src);\r
      }\r
      extractBtn.disabled = false;\r
    }\r
  });\r
}\r
`;Kt({logger:{message:e=>console.log(`[videolab] ${e.type}: ${e.text}`),progress:e=>console.log(`[videolab] progress: ${e.percentage}%`)}});const Ve=[{id:"bleeps",label:"Bleeps",render:qi,source:lr},{id:"audio",label:"Custom audio",render:Ri,source:ar},{id:"extract",label:"Extract frames",render:tr,source:mr},{id:"filters",label:"Filters",render:Yi,source:cr},{id:"freeze",label:"Freeze frame",render:Qi,source:hr},{id:"overlay",label:"Image overlay",render:Ui,source:rr},{id:"trim",label:"Tip and tail",render:Li,source:ir},{id:"titles",label:"Titles",render:Gi,source:dr},{id:"transitions",label:"Transitions",render:Wi,source:nr},{id:"video-overlay",label:"Video overlay",render:Vi,source:sr},{id:"stitch",label:"Video stitching",render:zi,source:or}],Vt=document.getElementById("nav"),Ue=document.getElementById("main");function ur(e){Ue.innerHTML="";const t=document.createElement("div");t.className="tab-bar";const r=document.createElement("button");r.className="tab active",r.textContent=e.label;const i=document.createElement("button");i.className="tab",i.textContent="Source",t.appendChild(r),t.appendChild(i),Ue.appendChild(t);const s=document.createElement("div");s.className="tab-panel",Ue.appendChild(s);const a=document.createElement("div");a.className="tab-panel hidden";const o=document.createElement("pre");o.className="source-view";const n=document.createElement("code");n.textContent=e.source,o.appendChild(n),a.appendChild(o),Ue.appendChild(a),e.render(s),r.addEventListener("click",()=>{r.classList.add("active"),i.classList.remove("active"),s.classList.remove("hidden"),a.classList.add("hidden")}),i.addEventListener("click",()=>{i.classList.add("active"),r.classList.remove("active"),a.classList.remove("hidden"),s.classList.add("hidden")})}function Ot(e){const t=Ve.find(r=>r.id===e)??Ve[0];for(const r of Vt.querySelectorAll("button"))r.classList.toggle("active",r.dataset.id===t.id);ur(t)}for(const e of Ve){const t=document.createElement("button");t.textContent=e.label,t.dataset.id=e.id,t.addEventListener("click",()=>Ot(e.id)),Vt.appendChild(t)}Ot(Ve[0].id);
