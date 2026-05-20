var Rt=Object.defineProperty;var Ht=(e,t,r)=>t in e?Rt(e,t,{enumerable:!0,configurable:!0,writable:!0,value:r}):e[t]=r;var w=(e,t,r)=>Ht(e,typeof t!="symbol"?t+"":t,r);(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const a of s)if(a.type==="childList")for(const o of a.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&i(o)}).observe(document,{childList:!0,subtree:!0});function r(s){const a={};return s.integrity&&(a.integrity=s.integrity),s.referrerPolicy&&(a.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?a.credentials="include":s.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function i(s){if(s.ep)return;s.ep=!0;const a=r(s);fetch(s.href,a)}})();function at(e){const t=e.replace(/-/g,"+").replace(/_/g,"/"),r=atob(t+"=".repeat((4-t.length%4)%4)),i=new Uint8Array(new ArrayBuffer(r.length));for(let s=0;r.length>s;s++)i[s]=r.charCodeAt(s);return i}function Nt(e,t){const r=e.toLowerCase(),i=t.toLowerCase().trim();if(!i)return!1;if(i.startsWith("*.")){const s=i.slice(2);return!!s&&(r===s||r.endsWith("."+s))}return r===i}async function Wt(e){if(!e||typeof e!="string")return{licensed:!1,reason:"no license key supplied"};const t=await(async()=>null)();if(!t)return{licensed:!1,reason:"no public key embedded in build"};const r=e.indexOf(".");if(0>=r||r===e.length-1)return{licensed:!1,reason:"malformed license token"};const i=e.slice(0,r),s=e.slice(r+1);let a,o;try{a=at(s),o=at(i)}catch{return{licensed:!1,reason:"malformed license token"}}let n,d=!1;try{d=await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},t,a,(c=>{const h=new TextEncoder().encode(c),m=new Uint8Array(new ArrayBuffer(h.length));return m.set(h),m})(i))}catch{d=!1}if(!d)return{licensed:!1,reason:"invalid license signature"};try{const c=JSON.parse((l=o,new TextDecoder().decode(l)));if(typeof c.id!="string"||typeof c.licensee!="string"||typeof c.issued!="number")return{licensed:!1,reason:"malformed license payload"};let h;Array.isArray(c.audience)&&(h=c.audience.filter(m=>typeof m=="string"&&m.length>0),h.length===0&&(h=void 0)),n={id:c.id,licensee:c.licensee,issued:c.issued,expires:typeof c.expires=="number"?c.expires:void 0,audience:h}}catch{return{licensed:!1,reason:"malformed license payload"}}var l;if(n.expires!==void 0&&Date.now()>n.expires)return{licensed:!1,reason:"license expired",info:n};if(n.audience&&n.audience.length>0){const c=typeof location<"u"&&typeof location.hostname=="string"?location.hostname:"";if(!c||!((h,m)=>{for(const f of m)if(Nt(h,f))return!0;return!1})(c,n.audience))return{licensed:!1,reason:"audience mismatch",info:n}}return{licensed:!0,info:n}}function Gt(e){Ze={assetResolver:e.assetResolver??{},fontResolver:e.fontResolver??(t=>t),logger:e.logger},p.setExternalLogger(e.logger),kt=e.licenseKey?Wt(e.licenseKey).then(t=>{var r;return t.licensed?p.emit("Licensed to "+(((r=t.info)==null?void 0:r.licensee)??"unknown"),"log"):p.emit(`License invalid: ${t.reason??"unknown reason"} — running in unlicensed mode`,"warn"),t}):Promise.resolve(Pt)}function Tt(){return Ze.assetResolver}function _t(){return Ze.fontResolver}function Kt(){return kt}async function ot(e,t,r){try{const i={codec:e,width:t,height:r,framerate:30,bitrate:25e5};let s=await VideoEncoder.isConfigSupported(i);if(s.supported)return e;if(e.toLowerCase().startsWith("vp9")||e==="vp9"){const a=["vp9","vp09.00.10.08","vp09.00.11.08","vp09.00.12.08","vp09.00.13.08","vp09.00.20.08","vp09.00.21.08","vp09.00.30.08","vp09.02.10.08"];for(const o of a){const n={...i,codec:o};if(s=await VideoEncoder.isConfigSupported(n),s.supported)return o!==e&&p.emit(`Using ${o} codec variant for encoding`,"debug"),o}}if(e.toLowerCase().startsWith("avc1")){const a=[e.toLowerCase(),...$t];for(const o of a){const n={...i,codec:o};if(s=await VideoEncoder.isConfigSupported(n),s.supported)return o!==e&&p.emit(`Using ${o} codec variant for encoding`,"debug"),o}}return null}catch(i){return p.emit(`Error checking codec ${e}: ${i instanceof Error?i.message:i+""}`,"error"),null}}function me(e,t){if(e.startsWith("avc1")||e.startsWith("hev1")||e.startsWith("hvc1")||e.startsWith("vp09")||e.startsWith("av01")||e==="vp8"||e==="vp9")return e;if(e==="V_VP8")return"vp8";if(e==="V_VP9")return"vp09.00.10.08";if(e==="V_AVC"||e==="V_MPEG4/ISO/AVC"){if(t&&t.length>=4){const r=t[2],i=t[3];return`avc1.${t[1].toString(16).padStart(2,"0")}${r.toString(16).padStart(2,"0")}${i.toString(16).padStart(2,"0")}`}return p.emit("H.264 codec detected but no parameters available, using baseline profile","debug"),"avc1.42001e"}if(e==="V_MPEGH/ISO/HEVC"||e==="V_MPEG-H/ISO/HEVC"){if(t&&t.length>=13){const r=t[1],i=r>>6&3,s=`hev1.${i===0?"":i+"."}${31&r}.6.${r>>5&1?"H":"L"}${t[12]}.B0`;return p.emit("H.265 codec string: "+s,"debug"),s}return p.emit("H.265 codec detected but no parameters available, using main profile","debug"),"hev1.1.6.L93.B0"}return p.emit("Unknown codec: "+e,"warn"),e}async function qt(e){const t=await e.arrayBuffer(),r=new ImageDecoder({data:t,type:"image/gif"});await r.tracks.ready;const i=r.tracks.selectedTrack;if(!i)throw r.close(),Error("No tracks found in GIF file");const s=i.frameCount;p.emit(`Extracting ${s} frames from animated GIF...`,"debug");const a=[];let o=0;for(let n=0;s>n;n++){const d=(await r.decode({frameIndex:n})).image,l=d.displayWidth,c=d.displayHeight,h=new OffscreenCanvas(l,c).getContext("2d");if(!h){d.close();continue}h.drawImage(d,0,0);const m=h.getImageData(0,0,l,c),f=(d.duration??1e5)/1e3;a.push({data:new Uint8Array(m.data),width:l,height:c,delayMs:f}),o+=f,d.close()}return r.close(),p.emit(`GIF extraction complete: ${a.length} frames, ${o}ms total duration`,"debug"),{frames:a,totalDurationMs:o}}function jt(e,t,r){if(t.length===0)return 0;const i=e%r;let s=0;for(let a=0;t.length>a;a++)if(s+=t[a].delayMs,s>i)return a;return t.length-1}async function Yt(e,t,r){const i=t!==void 0&&r!==void 0&&t>0&&r>0;let s=e;if(i){const a=((o,n,d)=>{const l=o.match(/<svg\b[^>]*>/i);if(!l)return o;const c=l[0];let h=c;return h=/\swidth\s*=\s*(["'])[^"']*\1/i.test(h)?h.replace(/\swidth\s*=\s*(["'])[^"']*\1/i,` width="${n}"`):h.replace(/<svg\b/i,`<svg width="${n}"`),h=/\sheight\s*=\s*(["'])[^"']*\1/i.test(h)?h.replace(/\sheight\s*=\s*(["'])[^"']*\1/i,` height="${d}"`):h.replace(/<svg\b/i,`<svg height="${d}"`),o.replace(c,h)})(await e.text(),Math.round(t),Math.round(r));s=new Blob([a],{type:"image/svg+xml"})}return new Promise((a,o)=>{const n=URL.createObjectURL(s),d=new Image;d.onload=()=>{createImageBitmap(d,{resizeWidth:i?Math.round(t):d.naturalWidth||d.width||1920,resizeHeight:i?Math.round(r):d.naturalHeight||d.height||1080}).then(l=>{URL.revokeObjectURL(n),a(l)}).catch(l=>{URL.revokeObjectURL(n),o(l)})},d.onerror=()=>{URL.revokeObjectURL(n),o(Error("Failed to load SVG image"))},d.src=n})}async function Xt(e,t,r,i,s){const a=[];for(let o=0;e.length>o;o++){const n=e[o];if(n.type!=="image")continue;const d=s(n);if(d){if(n.blurShape){const l=n.width,c=n.height,h=n.x,m=n.y,f=n.startTimeMs,u=n.durationMs===-1?t:n.durationMs;a.push({data:new Uint8Array(0),width:0,height:0,startTimeMs:f,durationMs:u,x:h/100*r,y:m/100*i,overlayWidth:l/100*r,overlayHeight:c/100*i,zIndex:n.zIndex,rotation:n.rotation??0,blurShape:n.blurShape,blurIntensity:n.blurIntensity??10});continue}try{const l=await d.arrayBuffer(),c=new Blob([l],{type:d.type});let h,m;if(d.type==="image/gif")try{const k=await qt(d);k.frames.length>1&&(h=k.frames,m=k.totalDurationMs)}catch(k){const $=Ee(k);p.emit(`Failed to decode GIF frames for ${n.guid}, falling back to static: ${$}`,"warn")}const f=n.width/100*r,u=n.height/100*i,v=n.x/100*r,E=n.y/100*i,F=d.type==="image/svg+xml"?await Yt(c,Math.max(1,Math.round(f)),Math.max(1,Math.round(u))):await createImageBitmap(c),b=F.width,S=F.height,y=new OffscreenCanvas(b,S).getContext("2d");if(!y){p.emit("Failed to get canvas context for image conversion","error"),F.close();continue}y.drawImage(F,0,0);const g=y.getImageData(0,0,b,S),x=new Uint8Array(g.data);F.close(),a.push({data:x,width:b,height:S,startTimeMs:n.startTimeMs,durationMs:n.durationMs===-1?t:n.durationMs,x:v,y:E,overlayWidth:f,overlayHeight:u,zIndex:n.zIndex,rotation:n.rotation??0,isFullscreen:n.isFullscreen,isFrame:!1,morphShape:n.morphShape,fadeInDurationMs:n.fadeInDurationMs,fadeOutDurationMs:n.fadeOutDurationMs,startTransitionType:n.startTransitionType,endTransitionType:n.endTransitionType,blinkIntervalMs:n.blinkIntervalMs,gifFrames:h,gifTotalDurationMs:m})}catch(l){const c=Ee(l);p.emit(`Failed to convert media item ${n.guid} to TiledImage: ${c}`,"error")}}}return a}function Ee(e){return e instanceof Error?e.message:e+""}function Se(e){return!!e&&["h264High","h264Main"].includes(e)}function ke(e){return e==="h265"}function nt(e,t,r,i,s,a){if(e.beginPath(),a==="circle")e.arc(t+i/2,r+s/2,Math.min(i,s)/2,0,2*Math.PI);else{const o=yi[a];if(!o||o.length===0)return;e.moveTo(t+o[0][0]*i,r+o[0][1]*s);for(let n=1;o.length>n;n++)e.lineTo(t+o[n][0]*i,r+o[n][1]*s);e.closePath()}e.clip()}async function Zt(e,t,r,i){const{opacity:s=Ae.opacity,paddingRight:a=Ae.paddingRight,paddingBottom:o=Ae.paddingBottom,heightFraction:n=Ae.heightFraction}={},d=await(async()=>{if(He)return He;if(mt)return null;mt=!0;const f=Tt().resolveWatermarkImage;if(!f)return p.emit("No watermark resolver configured; skipping watermark draw","warn"),null;let u;try{u=await f()}catch(v){return p.emit("Watermark resolver threw: "+v,"error"),null}if(!u)return null;try{const v=typeof u=="string"?await(await fetch(u)).blob():u;return He=await createImageBitmap(v)}catch(v){return p.emit("Failed to decode watermark image: "+v,"error"),null}})();if(!d)return;const l=Math.max(20,Math.round(r*n)),c=Math.round(l*(d.width/d.height)),h=t-c-a,m=r-l-o;e.save(),e.globalAlpha=s,e.globalCompositeOperation="source-over",e.drawImage(d,h,m,c,l),e.restore()}async function Ce(e,t,r,i,s,a,o,n,d,l){const c=(h=r,m=i,De&&ut===h&&ft===m||(De=new OffscreenCanvas(h,m),ut=h,ft=m,ve=De.getContext("2d",{willReadFrequently:!0})),ve?(ve.setTransform(1,0,0,1,0,0),ve.globalAlpha=1,ve.globalCompositeOperation="source-over",ve.filter="none",{canvas:De,ctx:ve}):null);var h,m;if(!c)throw Error("Failed to get canvas 2D context");const{canvas:f,ctx:u}=c;u.clearRect(0,0,r,i),u.globalAlpha=1,u.globalCompositeOperation="source-over",s&&(u.filter=s);const v=t.some(g=>g.isFrame);let E=0,F=0,b=r,S=i;const y=d!==void 0&&1>d&&d>=0;if(y){const g=u.filter;u.filter="none",u.fillStyle="#000000",u.fillRect(0,0,r,i),u.filter=g,u.save();const x=r/2,k=i/2;u.translate(x,k),u.scale(d,d),u.translate(-x,-k)}if(e instanceof VideoFrame)throw Error("VideoFrame compositing not yet implemented. Please provide ImageBitmap.");if(v){u.fillStyle="#000000",u.fillRect(0,0,r,i);const g=30,x=g,k=Math.round(g*(r/i));E=k,F=x,b=r-2*k,S=i-2*x,u.drawImage(e,E,F,b,S)}else(d===void 0||d>0)&&u.drawImage(e,0,0,r,i);y&&u.restore(),s&&(u.filter="none");for(const g of t)if(!g.blinkIntervalMs||0>=g.blinkIntervalMs||a===void 0||Math.floor((a-g.startTimeMs)/g.blinkIntervalMs)%2!=1){if(g.blurShape){const x=2*(g.blurIntensity??10);u.save(),u.beginPath(),g.blurShape==="ellipse"?u.ellipse(g.xPx+g.widthPx/2,g.yPx+g.heightPx/2,g.widthPx/2,g.heightPx/2,0,0,2*Math.PI):u.rect(g.xPx,g.yPx,g.widthPx,g.heightPx),u.clip(),u.filter=`blur(${x}px)`,u.drawImage(e,E,F,b,S),u.filter="none",u.restore();continue}try{let x=g.data,k=g.width,$=g.height;if(g.gifFrames&&g.gifFrames.length>1&&g.gifTotalDurationMs&&a!==void 0){const O=jt(a-g.startTimeMs,g.gifFrames,g.gifTotalDurationMs),L=g.gifFrames[O];x=L.data,k=L.width,$=L.height}const M=await Qt(x,k,$);if(u.globalAlpha=g.opacity!==void 0?g.opacity:1,u.globalCompositeOperation="source-over",g.revealScale!==void 0&&0>=g.revealScale){M.close();continue}if(g.isFullscreen&&g.width>0&&g.height>0){if(g.clipRect&&(0>=g.clipRect.width||0>=g.clipRect.height)){M.close();continue}u.fillStyle="#000000",u.fillRect(0,0,r,i);const O=g.width/g.height;let L,G;O>r/i?(L=r,G=r/O):(G=i,L=i*O);const j=(r-L)/2,Y=(i-G)/2,q=g.clipRect&&g.clipRect.width>0&&g.clipRect.height>0;if(q){u.save();const A=L/(g.overlayWidth??g.width),D=G/(g.overlayHeight??g.height);u.beginPath(),u.rect(j+g.clipRect.x*A,Y+g.clipRect.y*D,g.clipRect.width*A,g.clipRect.height*D),u.clip()}const B=g.revealScale!==void 0&&1>g.revealScale;if(B){u.save();const A=r/2,D=i/2;u.translate(A,D),u.scale(g.revealScale,g.revealScale),u.translate(-A,-D)}u.drawImage(M,j,Y,L,G),B&&u.restore(),q&&u.restore(),M.close();continue}const C=g.widthPx,P=g.heightPx,T=g.xPx,I=g.yPx;if(g.clipRect&&(0>=g.clipRect.width||0>=g.clipRect.height)){M.close();continue}const V=g.clipRect&&g.clipRect.width>0&&g.clipRect.height>0;if(V){u.save();const O=C/(g.overlayWidth??g.width),L=P/(g.overlayHeight??g.height);u.beginPath(),u.rect(T+g.clipRect.x*O,I+g.clipRect.y*L,g.clipRect.width*O,g.clipRect.height*L),u.clip()}const z=g.revealScale!==void 0&&1>g.revealScale;if(z){u.save();const O=T+C/2,L=I+P/2;u.translate(O,L),u.scale(g.revealScale,g.revealScale),u.translate(-O,-L)}g.rotation&&g.rotation!==0?(u.save(),u.translate(T+C/2,I+P/2),u.rotate(g.rotation*Math.PI/180),g.morphShape&&nt(u,-C/2,-P/2,C,P,g.morphShape),u.drawImage(M,-C/2,-P/2,C,P),u.restore()):g.morphShape?(u.save(),nt(u,T,I,C,P,g.morphShape),u.drawImage(M,T,I,C,P),u.restore()):u.drawImage(M,T,I,C,P),z&&u.restore(),V&&u.restore(),M.close()}catch(x){p.emit(`Failed to composite image at z-index ${g.zIndex}: ${x instanceof Error?x.message:x+""}`,"error")}}n!==!0||a===void 0||o===void 0||1e4>o||o-5e3>a||await Zt(u,r,i),l===!0&&((g,x,k)=>{g.save(),g.setTransform(1,0,0,1,0,0),g.globalAlpha=1,g.globalCompositeOperation="source-over",g.filter="none",g.textAlign="center",g.textBaseline="alphabetic";const $=.92*x;let M=Math.max(16,Math.round(.05*k));g.font=`bold ${M}px sans-serif`;let C=g.measureText(Ne).width;C>$&&(M=Math.max(12,Math.floor(M*($/C))),g.font=`bold ${M}px sans-serif`);const P=x/2,T=k-Math.max(8,Math.round(.025*k));g.lineJoin="round",g.miterLimit=2,g.lineWidth=Math.max(2,Math.round(.18*M)),g.strokeStyle="rgba(0, 0, 0, 0.9)",g.strokeText(Ne,P,T),g.fillStyle="#ffeb1f",g.fillText(Ne,P,T),g.restore()})(u,r,i);try{return await createImageBitmap(f)}catch(g){throw p.emit("Failed to create ImageBitmap from canvas: "+(g instanceof Error?g.message:g+""),"error"),Error("Unable to convert OffscreenCanvas to ImageBitmap. Please ensure you are using a modern browser with OffscreenCanvas support.")}}async function Qt(e,t,r){const i=new ImageData(new Uint8ClampedArray(e),t,r);return createImageBitmap(i)}function Jt(e){const t=(i=>{if(5>i.length)return null;let s=0,a=null;for(;i.length>=s+5;){const o=i[s]<<24|i[s+1]<<16|i[s+2]<<8|i[s+3];if(o===0||s+4+o>i.length)break;const n=i[s+4],d={forbidden_zero_bit:n>>7&1,nal_ref_idc:n>>5&3,nal_unit_type:31&n};if(d.nal_unit_type===1||d.nal_unit_type===5)return d;a||(a=d),s+=4+o}return a})(e.data);if(!t)return!0;const r=e.data.length;return!(t.nal_unit_type!==1&&t.nal_unit_type!==5||t.nal_unit_type===5&&5e3>r&&(p.emit(`Skipping abnormally small IDR keyframe at ${e.timestamp}ms (${r} bytes - likely pre-roll frame)`,"debug"),1))}function dt(e){const t=(i=>{if(6>i.length)return null;let s=0,a=null;for(;i.length>=s+6;){const o=i[s]<<24|i[s+1]<<16|i[s+2]<<8|i[s+3];if(o===0||s+4+o>i.length)break;const n=i[s+4],d=i[s+5],l={nal_unit_type:n>>1&63,nuh_layer_id:(1&n)<<5|d>>3&31,nuh_temporal_id_plus1:7&d};if(31>=l.nal_unit_type)return l;a||(a=l),s+=4+o}return a})(e.data);if(!t)return!0;if(t.nal_unit_type>=32)return!1;const r=e.data.length;return!(t.nal_unit_type===19||t.nal_unit_type===20)||r>=5e3||(p.emit(`Skipping abnormally small H.265 IDR keyframe at ${e.timestamp}ms (${r} bytes - likely pre-roll frame)`,"debug"),!1)}function $e(e){return .5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,e)))}function ei(e,t,r,i){const s=e.replace(/In$|Out$/,""),a=e.endsWith("In");switch(s){case"WipeDown":return a?{x:0,y:Math.round(t*i),width:r,height:Math.round((1-t)*i)}:{x:0,y:0,width:r,height:Math.round(t*i)};case"WipeUp":return a?{x:0,y:0,width:r,height:Math.round((1-t)*i)}:{x:0,y:Math.round((1-t)*i),width:r,height:Math.round(t*i)};case"WipeLeft":return a?{x:Math.round(t*r),y:0,width:Math.round((1-t)*r),height:i}:{x:0,y:0,width:Math.round(t*r),height:i};case"WipeRight":return a?{x:0,y:0,width:Math.round((1-t)*r),height:i}:{x:Math.round((1-t)*r),y:0,width:Math.round(t*r),height:i};default:return}}function lt(e,t,r,i){const s=e.replace(/In$|Out$/,"");if(e.endsWith("In"))switch(s){case"WipeDown":return{x:0,y:0,width:r,height:Math.round(t*i)};case"WipeUp":return{x:0,y:Math.round((1-t)*i),width:r,height:Math.round(t*i)};case"WipeRight":return{x:0,y:0,width:Math.round(t*r),height:i};case"WipeLeft":return{x:Math.round((1-t)*r),y:0,width:Math.round(t*r),height:i};default:return}else switch(s){case"WipeDown":return{x:0,y:Math.round(t*i),width:r,height:Math.round((1-t)*i)};case"WipeUp":return{x:0,y:0,width:r,height:Math.round((1-t)*i)};case"WipeRight":return{x:Math.round(t*r),y:0,width:Math.round((1-t)*r),height:i};case"WipeLeft":return{x:0,y:0,width:Math.round((1-t)*r),height:i};default:return}}function ze(e,t){return e==="ExplodeIn"?Math.max(0,Math.min(1,t)):e==="ImplodeOut"?Math.max(0,Math.min(1,1-t)):void 0}function ti(e,t){return e.filter(r=>r.type==="image"&&t>=r.startTimeMs&&r.startTimeMs+r.durationMs>t)}function ii(e){return e.some(t=>t.type==="image")}function Xe(e,t){var s,a;if(e.length===0)return{containerFormat:"mp4",targetCodec:"V_MPEG4/ISO/AVC",reason:"default (no segments)"};if(e.length>1)return{containerFormat:"mp4",targetCodec:"V_MPEG4/ISO/AVC",reason:"multi-segment export (always MP4)"};const r=e[0],i=(a=(s=r.videoSource.name.match(/\.([^.]+)$/))==null?void 0:s[1])==null?void 0:a.toLowerCase();if(i==="webm"||i==="mkv"){const o=r.trimStartMs>0,n=(r.speed??1)!==1,d=!!t&&((l,c)=>{const h=l.startTimeMs+l.durationMs,m=(f,u)=>h>f&&f+u>l.startTimeMs;return c.some(f=>f.type==="image"?m(f.startTimeMs,f.durationMs):!(f.type!=="video"&&f.type!=="title"||!f.items)&&f.items.some(u=>(u.type==="transition"||u.type==="frame")&&m(u.startTimeMs,u.durationMs)))})(r,t);return o||d||n||r.isReversed===!0?{containerFormat:"mp4",targetCodec:"V_MPEG4/ISO/AVC",reason:"single WebM with transcoding (overlays, left-trim, speed, or reverse → MP4 for reliability)"}:i==="mkv"?{containerFormat:"mp4",targetCodec:"V_MPEG4/ISO/AVC",reason:"single MKV segment (MKV may contain H.264 → MP4 for safety)"}:{containerFormat:"webm",targetCodec:"V_VP9",reason:"single WebM segment (passthrough)"}}return{containerFormat:"mp4",targetCodec:"V_MPEG4/ISO/AVC",reason:"single MP4 segment or other format"}}function Re(e){const t=e.toLowerCase();return t.includes("avc")||t.includes("h264")||t.includes("h.264")?"h264":t.includes("hevc")||t.includes("h265")||t.includes("h.265")||t.includes("hev1")||t.includes("hvc1")?"h265":t.includes("vp9")||t.includes("vp09")?"vp9":t.includes("vp8")?"vp8":t}function ri(e){return e.endsWith("In")}function te(){if(typeof crypto.randomUUID=="function")return crypto.randomUUID();const e=new Uint8Array(16);crypto.getRandomValues(e),e[6]=15&e[6]|64,e[8]=63&e[8]|128;const t=Array.from(e,r=>r.toString(16).padStart(2,"0")).join("");return t.slice(0,8)+"-"+t.slice(8,12)+"-"+t.slice(12,16)+"-"+t.slice(16,20)+"-"+t.slice(20)}function xe(e){let t="";for(let r=0;e.length>r;r++)t+=String.fromCharCode(e[r]);return btoa(t)}function Fe(e){const t=atob(e),r=new Uint8Array(t.length);for(let i=0;t.length>i;i++)r[i]=t.charCodeAt(i);return r}function si(e){const t=e.match(/^Tint(Red|Blue|Green)-(\d+)$/);return t?{color:t[1],saturation:parseInt(t[2],10)}:null}function ai(e){if(e==="Blur")return Ai;const t=e.match(/^Blur-(\d+)$/);return t?parseInt(t[1],10):null}function oi(e){return e&&e.length!==0?e.map(t=>{const r=si(t);if(r)return((s,a)=>{if(a===0)return"";const o=a/100,n=$i[s],d=1+9*o;return`sepia(${o.toFixed(2)}) saturate(${d.toFixed(2)}) hue-rotate(${n}deg)`})(r.color,r.saturation);const i=ai(t);return i!==null?`blur(${(i/100*10).toFixed(1)}px)`:ki[t]??""}).filter(Boolean).join(" "):""}function ni(e){const t={...e};return t.codecPrivate instanceof Uint8Array&&(t.codecPrivate64=xe(t.codecPrivate),delete t.codecPrivate),t.codecState instanceof Uint8Array&&(t.codecState64=xe(t.codecState),delete t.codecState),t}function di(e){e.codecPrivate64&&(e.codecPrivate=Fe(e.codecPrivate64)),e.audioCodecPrivate64&&(e.audioCodecPrivate=Fe(e.audioCodecPrivate64)),e.audioCodecState64&&(e.audioCodecState=Fe(e.audioCodecState64))}function li(e){for(const t of e)t.codecPrivate64&&(t.codecPrivate=Fe(t.codecPrivate64)),t.codecState64&&(t.codecState=Fe(t.codecState64))}function ct(e,t,r,i,s,a){const o=(s.tracks??[]).map(n=>({number:n.number,type:n.type,codec:n.codec,codecPrivate:n.codecPrivate,codecPrivate64:n.codecPrivate64,codecState:n.codecState,codecState64:n.codecState64,name:n.name,timescale:n.timescale,width:n.videoWidth,height:n.videoHeight,displayWidth:n.videoDisplayWidth,displayHeight:n.videoDisplayHeight,frameRate:n.videoFrameRate,bitrate:n.videoBitrate,rotation:n.videoRotation,channels:n.audioChannels,sampleRate:n.audioSampleRate,audioBitrate:n.audioBitrate}));return{guid:e,fileName:t,fileSize:r,type:"video",mimeType:i,size:{width:s.videoWidth??0,height:s.videoHeight??0},maxDurationMs:s.duration,codec:s.videoCodec??"",tracks:o,details:{timecodeScale:s.timecodeScale,codecPrivate:s.videoCodecPrivate,codecPrivate64:s.videoCodecPrivate64,frameRate:s.videoFrameRate,displayWidth:s.videoDisplayWidth,displayHeight:s.videoDisplayHeight,rotation:s.videoRotation,bitrate:s.videoBitrate,audioCodec:s.audioCodec,audioCodecPrivate:s.audioCodecPrivate,audioCodecPrivate64:s.audioCodecPrivate64,audioCodecState:s.audioCodecState,audioCodecState64:s.audioCodecState64,audioChannels:s.audioChannels,audioSampleRate:s.audioSampleRate,audioBitrate:s.audioBitrate},file:a}}function ci(e){return{fileName:e.fileName,fileSize:e.fileSize,duration:e.maxDurationMs,timecodeScale:e.details.timecodeScale,videoCodec:e.codec,videoCodecPrivate:e.details.codecPrivate,videoCodecPrivate64:e.details.codecPrivate64,videoWidth:e.size.width,videoHeight:e.size.height,videoFrameRate:e.details.frameRate,videoDisplayWidth:e.details.displayWidth,videoDisplayHeight:e.details.displayHeight,videoRotation:e.details.rotation,videoBitrate:e.details.bitrate,audioCodec:e.details.audioCodec,audioCodecPrivate:e.details.audioCodecPrivate,audioCodecPrivate64:e.details.audioCodecPrivate64,audioCodecState:e.details.audioCodecState,audioCodecState64:e.details.audioCodecState64,audioChannels:e.details.audioChannels,audioSampleRate:e.details.audioSampleRate,audioBitrate:e.details.audioBitrate,tracks:e.tracks.map(t=>({number:t.number,type:t.type,codec:t.codec,codecPrivate:t.codecPrivate,codecPrivate64:t.codecPrivate64,codecState:t.codecState,codecState64:t.codecState64,name:t.name,timescale:t.timescale,videoWidth:t.width,videoHeight:t.height,videoDisplayWidth:t.displayWidth,videoDisplayHeight:t.displayHeight,videoFrameRate:t.frameRate,videoBitrate:t.bitrate,videoRotation:t.rotation,audioChannels:t.channels,audioSampleRate:t.sampleRate,audioBitrate:t.audioBitrate}))}}var p=new class{constructor(){w(this,"messageCallbacks",[]);w(this,"progressCallbacks",[]);w(this,"abortController",null);w(this,"externalLogger")}setExternalLogger(e){this.externalLogger=e}onMessage(e){return this.messageCallbacks.push(e),()=>{this.messageCallbacks=this.messageCallbacks.filter(t=>t!==e)}}onProgress(e){return this.progressCallbacks.push(e),()=>{this.progressCallbacks=this.progressCallbacks.filter(t=>t!==e)}}emit(e,t="log"){var i;const r={text:e,type:t,timestamp:Date.now()};if((i=this.externalLogger)!=null&&i.message)try{this.externalLogger.message(r)}catch{}for(const s of this.messageCallbacks)try{s(r)}catch{}}emitProgress(e){var t;if((t=this.externalLogger)!=null&&t.progress)try{this.externalLogger.progress({percentage:e.percentage,frameProcessed:e.frameProcessed,totalFrames:e.totalFrames,elapsedTimeMs:e.elapsedTimeMs,estimatedTimeRemainingMs:e.estimatedTimeRemainingMs})}catch{}for(const r of this.progressCallbacks)try{r(e)}catch{}}createAbortController(){return this.abortController=new AbortController,this.abortController}getAbortController(){return this.abortController}abort(){this.abortController&&this.abortController.abort()}clearCallbacks(){this.messageCallbacks=[],this.progressCallbacks=[],this.abortController=null}},Ze={assetResolver:{},fontResolver(e){return e}},Pt={licensed:!1,reason:"no license key configured"},kt=Promise.resolve(Pt),$t=["avc1.640034","avc1.640033","avc1.640032","avc1.64002a","avc1.640029","avc1.640028","avc1.64001e","avc1.4d4029","avc1.4d4020","avc1.4d401f","avc1.4d401e","avc1.42c01e","avc1.42e01e","avc1.42001e"],At=class{constructor(e){w(this,"byteLength");w(this,"file");w(this,"ranges",[]);this.file=e,this.byteLength=e.size}async loadRange(e,t){if(0>=t)return;const r=Math.min(e+t,this.byteLength);if(e>=r||this.findRangeContaining(e,r-e))return;let i=e,s=r;const a=[];for(const d of this.ranges){const l=d.offset+d.length;l>e&&r>d.offset?(i>d.offset&&(i=d.offset),l>s&&(s=l)):a.push(d)}const o=await this.file.slice(i,s).arrayBuffer(),n=new Uint8Array(o);this.ranges=a,this.insertRange({offset:i,length:n.byteLength,bytes:n,view:new DataView(o)})}async readBytes(e,t){if(0>=t)return new Uint8Array(0);const r=Math.min(e+t,this.byteLength);if(e>=r)return new Uint8Array(0);const i=await this.file.slice(e,r).arrayBuffer();return new Uint8Array(i)}unloadRange(e,t){if(0>=t)return;const r=e+t;this.ranges=this.ranges.filter(i=>e>=i.offset+i.length||i.offset>=r)}isLoaded(e,t){return this.findUncoveredSubRanges(e,e+t).length===0}getUint8(e){const t=this.requireRange(e,1);return t.view.getUint8(e-t.offset)}getUint16(e,t=!1){const r=this.requireRange(e,2);return r.view.getUint16(e-r.offset,t)}getUint32(e,t=!1){const r=this.requireRange(e,4);return r.view.getUint32(e-r.offset,t)}getInt16(e,t=!1){const r=this.requireRange(e,2);return r.view.getInt16(e-r.offset,t)}getInt32(e,t=!1){const r=this.requireRange(e,4);return r.view.getInt32(e-r.offset,t)}getFloat32(e,t=!1){const r=this.requireRange(e,4);return r.view.getFloat32(e-r.offset,t)}getFloat64(e,t=!1){const r=this.requireRange(e,8);return r.view.getFloat64(e-r.offset,t)}getBytes(e,t){if(0>=t)return new Uint8Array(0);const r=this.requireRange(e,t),i=e-r.offset;return r.bytes.subarray(i,i+t)}clear(){this.ranges=[]}requireRange(e,t){if(0>e||e+t>this.byteLength)throw new RangeError(`SparseBuffer access out of bounds: offset=${e}, length=${t}, byteLength=${this.byteLength}`);const r=this.findRangeContaining(e,t);if(!r)throw this.ranges.map(i=>`[${i.offset}, ${i.offset+i.length})`).join(" "),Error(`SparseBuffer range not loaded: offset=${e}, length=${t}`);return r}findRangeContaining(e,t){const r=e+t;let i=0,s=this.ranges.length-1;for(;s>=i;){const a=i+s>>1,o=this.ranges[a];if(o.offset>e)s=a-1;else{if(o.offset+o.length>e)return r>o.offset+o.length?null:o;i=a+1}}return null}findUncoveredSubRanges(e,t){const r=[];let i=e;for(const s of this.ranges){if(i>=t)break;const a=s.offset+s.length;a>i&&(s.offset>i&&r.push({start:i,end:Math.min(s.offset,t)}),i=Math.max(i,a))}return t>i&&r.push({start:i,end:t}),r}insertRange(e){let t=0;for(;this.ranges.length>t&&e.offset>this.ranges[t].offset;)t++;this.ranges.splice(t,0,e)}},Te=class{constructor(e){w(this,"file");w(this,"view",null);w(this,"loadPromise",null);w(this,"clusters",[]);w(this,"details",null);w(this,"vorbisCodecPrivateNeedsReconstruction",!1);w(this,"vorbisCodecPrivateCache",null);w(this,"cachedAllVideoFrames",null);w(this,"cachedVideoFrameIndices",new Map);this.file=e}async getDetails(){if(this.details)return this.details;if(await this.loadFile(),!this.view)throw Error("Failed to load file");if(4>this.view.byteLength||this.view.getUint32(0,!1)!==440786851)throw Error("File is not a valid WebM file");const e={fileName:this.file.name,fileSize:this.file.size,duration:0,timecodeScale:1e6,tracks:[]};let t=0;const r=Math.min(this.view.byteLength,1e6);let i=!1;for(;r>t;){if(this.view.byteLength-t>=4&&this.view.getUint8(t)===24&&this.view.getUint8(t+1)===83&&this.view.getUint8(t+2)===128&&this.view.getUint8(t+3)===103){i=!0;break}t++}if(!i)throw Error("Could not find Segment element in WebM file");if(t+=4,t>=this.view.byteLength)throw Error("Unexpected end of file while parsing Segment");const s=this.parseElementSize(t),a=1024>s.value||s.value>this.view.byteLength?this.view.byteLength-t-s.size:s.value;t+=s.size;const o=Math.min(t+a,this.view.byteLength);let n=!1,d=!1;for(;o>t&&(!n||!d)&&this.view.byteLength>t;){const{id:l,size:c}=this.parseVarInt(t);if(c.size===0||(t+=c.size,t>=this.view.byteLength))break;const h=this.parseElementSize(t),m=h.value,f=h.size;if(f===0||(t+=f,t+m>this.view.byteLength))break;if(l===357149030){const u=this.parseInfo(t,m);e.duration=u.duration,e.timecodeScale=u.timecodeScale,n=!0}else if(l===357148964){const u=this.parseInfo(t,m);e.duration=u.duration,e.timecodeScale=u.timecodeScale,n=!0}else if(l===374648427){const u=this.parseTracks(t,m);e.tracks=u.trackList,u.trackList.forEach(v=>{v.type==="video"?(e.videoCodec=v.codec,e.videoCodecPrivate=v.codecPrivate,e.videoWidth=v.videoWidth,e.videoHeight=v.videoHeight,e.videoFrameRate=v.videoFrameRate,e.videoDisplayWidth=v.videoDisplayWidth,e.videoDisplayHeight=v.videoDisplayHeight,e.videoBitrate=v.videoBitrate):v.type==="audio"&&(e.audioCodec=v.codec,e.audioCodecPrivate=v.codecPrivate,e.audioCodecState=v.codecState,e.audioChannels=v.audioChannels,e.audioSampleRate=v.audioSampleRate,e.audioBitrate=v.audioBitrate)}),d=!0}t+=m}if(e.duration&&e.duration>0){const l=8*e.fileSize/(e.duration/1e3);e.videoCodec&&!e.videoBitrate&&(e.videoBitrate=l),e.audioCodec&&!e.audioBitrate&&(e.audioBitrate=.1*l)}return this.vorbisCodecPrivateNeedsReconstruction=e.audioCodec==="A_VORBIS",this.details=e,e}async getTotalVideoFrameCount(e){return this.cachedAllVideoFrames!==null?this.cachedAllVideoFrames.length:(await this.extractAllVideoFrames(e),(this.cachedAllVideoFrames??[]).length)}async extractAllVideoFrames(e){if(this.cachedAllVideoFrames!==null)return;if(await this.loadFile(),!this.view)throw Error("Failed to load file");const t=(await this.getDetails()).tracks.find(a=>a.type==="video");if(!t)throw Error("No video track found in WebM file");const r=t.number,i=[];for(let a=0;this.clusters.length>a;a++){const o=this.clusters[a];try{await this.view.loadRange(o.contentOffset,o.contentSize);const n=this.parseCluster(o.contentOffset,o.contentSize);this.view.unloadRange(o.contentOffset,o.contentSize);const d=n.filter(l=>l.trackNumber===r);i.push(...d)}catch(n){throw n}e&&e((a+1)/Math.max(this.clusters.length,1)*100)}const s=t.codec??"";s==="V_MPEG4/ISO/AVC"||s==="V_AVC"||i.sort((a,o)=>a.timestamp-o.timestamp),this.cachedAllVideoFrames=i,this.cachedVideoFrameIndices.clear();for(let a=0;i.length>a;a++)this.cachedVideoFrameIndices.set(a,a)}async getVideoFrames(e={}){if(this.cachedAllVideoFrames===null&&await this.extractAllVideoFrames(e.onProgress),!this.cachedAllVideoFrames||this.cachedAllVideoFrames.length===0)throw Error("No video frames found");const t=e.maxFrames??100,r=e.onlyKeyframes??!1,i=this.cachedAllVideoFrames;let s=0;if(e.startTimestamp!==void 0){const m=e.startTimestamp;let f=-1;for(let u=0;i.length>u;u++){const v=i[u];if(v.timestamp>=0&&(!r||v.isKeyFrame)&&v.timestamp>=m){f=u;break}}if(0>f){for(let u=0;i.length>u;u++)if(i[u].timestamp>=0){s=u;break}}else s=f}const a=i.map((m,f)=>({frame:m,originalIndex:f})),o=a.map(m=>m.frame);let n=s;if(10>=t&&o[s]&&o[s].isDisplayable===!1){for(let m=s;Math.min(s+3,o.length)>m;m++)if(o[m]&&o[m].isDisplayable!==!1){n=m;break}}let d=Math.min(n,o.length-1);for(let m=d-1;m>=Math.max(0,d-100);m--)if(m>=0&&o.length>m&&o[m]&&o[m].isKeyFrame){d=m;break}if(o[d]&&!o[d].isKeyFrame){for(let m=0;o.length>m;m++)if(o[m]&&o[m].isKeyFrame){d=m;break}}const l=o.slice(d,Math.min(Math.min(n+t,o.length)+10,o.length));for(let m=0;l.length>m;m++){const f=d+m;a.length>f&&(l[m].originalFrameIndex=a[f].originalIndex)}const c=n-d;l.length>0&&(l[0].requestedRange={start:c,end:Math.min(c+t,l.length)});let h=r?l.filter(m=>m.isKeyFrame):l;return h=h.filter(m=>m.timestamp>=0),h}async getAudioFrames(e={}){var o;if(await this.loadFile(),!this.view)throw Error("Failed to load file");const t=(await this.getDetails()).tracks.find(n=>n.type==="audio");if(!t)throw Error("No audio track found in WebM file");const r=t.number,i=[],{maxFrames:s=100,onProgress:a}=e;for(let n=0;this.clusters.length>n&&s>i.length;n++){const d=this.clusters[n];await this.view.loadRange(d.contentOffset,d.contentSize);const l=this.parseCluster(d.contentOffset,d.contentSize);this.view.unloadRange(d.contentOffset,d.contentSize);const c=l.filter(h=>h.trackNumber===r);i.push(...c.slice(0,s-i.length)),a&&a((n+1)/Math.max(this.clusters.length,1)*100)}if(this.vorbisCodecPrivateNeedsReconstruction&&i.length>=3&&!this.vorbisCodecPrivateCache&&(!((o=this.details)!=null&&o.audioCodecState)||1e3>=this.details.audioCodecState.byteLength)){const n=i.slice(0,3),d=[];for(const m of n)d.push(m.data);const l=d.reduce((m,f)=>m+f.byteLength,0),c=new Uint8Array(l);let h=0;for(const m of d)c.set(m,h),h+=m.byteLength;this.vorbisCodecPrivateCache=c,this.details&&(this.details.audioCodecPrivate=c)}return i.sort((n,d)=>n.timestamp-d.timestamp),i}async loadFile(){return this.loadPromise||(this.loadPromise=(async()=>{this.view=new At(this.file),await this.loadMetadataAndIndexClusters()})()),this.loadPromise}async loadMetadataAndIndexClusters(){if(!this.view)return;const e=this.file.size;await this.view.loadRange(0,Math.min(4096,e));let t=0;const r=Math.min(e,1e6);let i=!1;for(;r>=t+4;){if(this.view.isLoaded(t,4)||await this.view.loadRange(t,Math.min(4096,e-t)),this.view.getUint8(t)===24&&this.view.getUint8(t+1)===83&&this.view.getUint8(t+2)===128&&this.view.getUint8(t+3)===103){i=!0;break}t++}if(!i)return;t+=4,this.view.isLoaded(t,Math.min(16,e-t))||await this.view.loadRange(t,Math.min(16,e-t));const s=this.parseElementSize(t);t+=s.size;const a=t+(1024>s.value||s.value>e?e-t:s.value);for(;a>t;){const o=Math.min(16,a-t);if(2>o)break;this.view.isLoaded(t,o)||await this.view.loadRange(t,o);const{id:n,size:d}=this.parseVarInt(t);if(d.size===0)break;const l=t+d.size,c=this.parseElementSize(l);if(c.size===0)break;const h=l+c.size;let m=c.value;m===-1&&(m=n===524531317?await this.scanForwardForNextCluster(h,a)-h:a-h),h+m>a&&(m=a-h);const f=h+m;n===524531317?this.clusters.push({contentOffset:h,contentSize:m}):await this.view.loadRange(t,f-t),t=f}}async scanForwardForNextCluster(e,t){let r=e;for(;t>=r+4;){const i=Math.min(65536,t-r),s=await this.view.readBytes(r,i),a=s.byteLength-3;for(let o=0;a>o;o++)if(s[o]===31&&s[o+1]===67&&s[o+2]===182&&s[o+3]===117)return r+o;if(4>=s.byteLength)break;r+=s.byteLength-3}return t}parseCluster(e,t){if(!this.view)return[];const r=[],i=e+t;let s=e,a=0;for(;i>s&&this.view.byteLength>s;){const{id:o,size:n}=this.parseVarInt(s);if(n.size===0||(s+=n.size,s>=this.view.byteLength))break;const d=this.parseElementSize(s),l=d.value,c=d.size;if(c===0||(s+=c,l!==-1&&s+l>i)||l!==-1&&s+l>this.view.byteLength)break;if(o===231)a=this.readUint(s,l);else if(o===163){const h=this.parseSimpleBlock(s,l,a);h&&r.push(h)}else if(o===160){const h=this.parseBlockGroup(s,l,a);h&&r.push(h)}l!==-1?s+=l:s=i}return r}parseSimpleBlock(e,t,r){if(!this.view||4>t)return null;const i=127&this.view.getUint8(e);let s=1;const a=this.view.getInt16(e+s,!1);s+=2;const o=this.view.getUint8(e+s);s+=1;const n=!!(128&o),d=t-s;if(0>=d)return null;const l=this.view.getBytes(e+s,d);return{trackNumber:i,timestamp:r+a,isKeyFrame:n,isDisplayable:!0,data:new Uint8Array(l),duration:0}}parseBlockGroup(e,t,r){if(!this.view)return null;const i=e+t;let s=e,a=null,o=0;for(;i>s&&this.view.byteLength>s;){const{id:n,size:d}=this.parseVarInt(s);if(d.size===0||(s+=d.size,s>=this.view.byteLength))break;const l=this.parseElementSize(s),c=l.value,h=l.size;if(h===0||(s+=h,s+c>this.view.byteLength))break;n===160?a=this.parseSimpleBlock(s,c,r):n===155&&(o=this.readInt(s,c)),s+=c}return a&&(a.duration=o),a}parseVarInt(e){if(!this.view)return{id:0,value:0,size:{size:0,value:0}};if(0>e||e>=this.view.byteLength)return{id:0,value:0,size:{size:0,value:0}};const t=this.view.getUint8(e);let r=1;r=t===255?1:128>t?64>t?32>t?4:3:2:1,e+r>this.view.byteLength&&(r=Math.min(r,this.view.byteLength-e));let i=0;for(let s=0;r>s;s++)this.view.byteLength>e+s&&(i=i<<8|this.view.getUint8(e+s));return{id:i,value:i,size:{size:r,value:i}}}parseElementSize(e){if(!this.view)return{value:0,size:0};if(0>e||e>=this.view.byteLength)return{value:0,size:0};const t=this.view.getUint8(e);if(t===255)return{value:-1,size:1};let r=1,i=0;128&t?(r=1,i=127):64&t?(r=2,i=63):32&t?(r=3,i=31):16&t?(r=4,i=15):8&t?(r=5,i=7):4&t?(r=6,i=3):2&t?(r=7,i=1):(r=8,i=0),e+r>this.view.byteLength&&(r=this.view.byteLength-e);let s=t&i;for(let a=1;r>a;a++)this.view.byteLength>e+a&&(s=s<<8|this.view.getUint8(e+a));return{value:s,size:r}}parseInfo(e,t){if(!this.view)return{timecodeScale:1e6,duration:0};const r=e+t;let i=e;const s={timecodeScale:1e6,duration:0};for(;r>i&&this.view.byteLength>i;){const{id:a,size:o}=this.parseVarInt(i);if(o.size===0||(i+=o.size,i>=this.view.byteLength))break;const n=this.parseElementSize(i),d=n.value,l=n.size;if(l===0)break;i+=l,a===2807729?s.timecodeScale=this.readUint(i,d):a===17545&&(s.duration=this.readFloat(i,d)),i+=d}return s}parseTracks(e,t){if(!this.view)return{trackList:[]};const r=e+t;let i=e;const s=[];for(;r>i&&this.view.byteLength>i;){const{id:a,size:o}=this.parseVarInt(i);if(o.size===0||(i+=o.size,i>=this.view.byteLength))break;const n=this.parseElementSize(i),d=n.value,l=n.size;if(l===0)break;if(i+=l,a===174){const c=this.parseTrackEntry(i,d);c&&s.push(c)}i+=d}return{trackList:s}}parseTrackEntry(e,t){if(!this.view)return null;const r=e+t;let i=e;const s={},a=[];for(;r>i&&this.view.byteLength>i;){const{id:o,size:n}=this.parseVarInt(i);if(n.size===0||(i+=n.size,i>=this.view.byteLength))break;const d=this.parseElementSize(i),l=d.value,c=d.size;if(c===0)break;if(i+=c,a.push("0x"+o.toString(16).padStart(6,"0")),a.push("0x"+o.toString(16).padStart(6,"0")),o===215)s.number=this.readUint(i,l);else if(o===131){const h=this.readUint(i,l);s.type=h===1?"video":h===2?"audio":"unknown"}else if(o===134)s.codec=this.readString(i,l);else if(o===21358)s.name=this.readString(i,l);else if(o===224){const h=this.parseVideoSettings(i,l);s.videoWidth=h.width,s.videoHeight=h.height,s.videoFrameRate=h.frameRate,s.videoDisplayWidth=h.displayWidth,s.videoDisplayHeight=h.displayHeight}else if(o===225){const h=this.parseAudioSettings(i,l);s.audioChannels=h.channels,s.audioSampleRate=h.sampleRate}else if(o===232){const h=this.readUint(i,l);h>0&&(s.videoFrameRate=1e9/h)}else if(o===2352003){const h=this.readUint(i,l);h>0&&!s.videoFrameRate&&(s.videoFrameRate=1e9/h)}else if(o===25506||o===2459272){const h=new Uint8Array(this.view.getBytes(i,l));(s.type==="video"||l>10)&&(s.codecPrivate=h)}else if(o===162||o===2459272&&s.type==="audio"){const h=new Uint8Array(this.view.getBytes(i,l));s.type==="audio"&&(s.codecState=h,s.codecPrivate||(s.codecPrivate=h))}i+=l}return s.number&&s.type?s:null}parseVideoSettings(e,t){if(!this.view)return{width:0,height:0,frameRate:0,displayWidth:0,displayHeight:0,bitrate:0};const r=e+t;let i=e;const s={width:0,height:0,frameRate:0,displayWidth:0,displayHeight:0,bitrate:0};for(;r>i&&this.view.byteLength>i;){const{id:a,size:o}=this.parseVarInt(i);if(o.size===0||(i+=o.size,i>=this.view.byteLength))break;const n=this.parseElementSize(i),d=n.value,l=n.size;if(l===0)break;i+=l,a===176?s.width=this.readUint(i,d):a===186?s.height=this.readUint(i,d):a===2327523?s.frameRate=this.readFloat(i,d):a===21680?s.displayWidth=this.readUint(i,d):a===21690&&(s.displayHeight=this.readUint(i,d)),i+=d}return s}parseAudioSettings(e,t){if(!this.view)return{channels:1,sampleRate:0,bitrate:0};const r=e+t;let i=e;const s={channels:1,sampleRate:8e3,bitrate:0};for(;r>i&&this.view.byteLength>i;){const{id:a,size:o}=this.parseVarInt(i);if(o.size===0||(i+=o.size,i>=this.view.byteLength))break;const n=this.parseElementSize(i),d=n.value,l=n.size;if(l===0)break;i+=l,a===159?s.channels=this.readUint(i,d):a===181||a===30901?s.sampleRate=Math.round(this.readFloat(i,d)):a===25188&&(s.bitrate=this.readUint(i,d)),i+=d}return s}readUint(e,t){if(!this.view)return 0;let r=0;for(let i=0;t>i&&this.view.byteLength>e+i;i++)r=r<<8|this.view.getUint8(e+i);return r}readFloat(e,t){return this.view?t===4?this.view.getFloat32(e,!1):t===8?this.view.getFloat64(e,!1):0:0}readInt(e,t){if(!this.view)return 0;let r=0;for(let i=0;t>i&&this.view.byteLength>e+i;i++)r=r<<8|this.view.getUint8(e+i);return t>0&&128&this.view.getUint8(e)&&(r-=1<<8*t),r}readString(e,t){if(!this.view)return"";const r=this.view.getBytes(e,t);return new TextDecoder().decode(r)}async getCodecCapabilities(){const e=await this.getDetails(),t=e.videoCodec||"";if(t==="V_VP8")return{videoCodec:"V_VP8",webCodecsCodec:"vp8",requiresKeyframeAfterConfigure:!1};if(t==="V_VP9")return{videoCodec:"V_VP9",webCodecsCodec:"vp09.00.10.08",webCodecsCodecVariants:["vp09.00.10.08","vp09.00.20.08","vp09.00.30.08","vp09.00.40.08","vp09.02.10.08","vp09.02.20.08"],requiresKeyframeAfterConfigure:!1};if(t==="V_AVC"||t==="V_MPEG4/ISO/AVC"){const r=e.videoCodecPrivate&&e.videoCodecPrivate.length>0;let i="avc1.42001e";if(r&&e.videoCodecPrivate.length>=4){const s=e.videoCodecPrivate[2],a=e.videoCodecPrivate[3];i=`avc1.${e.videoCodecPrivate[1].toString(16).padStart(2,"0")}${s.toString(16).padStart(2,"0")}${a.toString(16).padStart(2,"0")}`}return{videoCodec:t,webCodecsCodec:i,requiresKeyframeAfterConfigure:!r,supportsH264WithoutCodecPrivate:!1}}return t==="V_MPEGH/ISO/HEVC"||t==="V_MPEG-H/ISO/HEVC"?{videoCodec:t,webCodecsCodec:me(t,e.videoCodecPrivate),requiresKeyframeAfterConfigure:!1}:{videoCodec:t,webCodecsCodec:t,requiresKeyframeAfterConfigure:!1}}async getCodecFeatures(){return{supportsNativeH264Encoding:!0,supportsVP8Encoding:!0,supportsVP9Encoding:!0,supportsTranscoding:!0,outputContainers:["webm"]}}get codecType(){if(this.details){const e=this.details.videoCodec||"";if(e==="V_VP9"||e.toLowerCase().includes("vp9"))return"vp9";if(e==="V_VP8"||e.toLowerCase().includes("vp8"))return"vp8";if(e==="V_AVC"||e==="V_MPEG4/ISO/AVC"||e.toLowerCase().includes("avc"))return"h264Main";if(e==="V_MPEGH/ISO/HEVC"||e==="V_MPEG-H/ISO/HEVC")return"h265"}return"unknown"}getFile(){return this.file}},Qe=class{constructor(e){w(this,"file");w(this,"view",null);w(this,"loadPromise",null);w(this,"details",null);w(this,"cachedAllVideoFrames",null);w(this,"nalLengthSize",4);w(this,"avcCInfo",null);this.file=e}async getDetails(){if(this.details)return this.details;if(await this.loadFile(),!this.view)throw Error("Failed to load file");if(8>this.view.byteLength||8>this.view.getUint32(0,!1)||!this.isString(4,"ftyp"))throw Error("File is not a valid MP4 file");const e={fileName:this.file.name,fileSize:this.file.size,duration:0,timecodeScale:1e3,tracks:[]};let t=0;const r=this.findBox(t,"moov");if(r===-1)throw Error("Could not find moov box in MP4 file");t=r+8;const i=r+this.view.getUint32(r,!1),s=this.findBox(t,"mvhd");if(s!==-1){const o=this.view.getUint8(s+8);let n,d;if(o===0)n=this.view.getUint32(s+20,!1),d=this.view.getUint32(s+24,!1);else if(o===1){n=this.view.getUint32(s+28,!1);const l=this.view.getUint32(s+32,!1);d=this.view.getUint32(s+36,!1),l>0&&p.emit("[MP4Demuxer] Warning: video duration > 2^32 units, may be truncated","warn")}else p.emit(`[MP4Demuxer] Unknown mvhd version: ${o}, assuming version 0`,"warn"),n=this.view.getUint32(s+20,!1),d=this.view.getUint32(s+24,!1);e.timecodeScale=n,e.duration=d/n*1e3}let a=t;for(;i>a;){const o=this.findBox(a,"trak",i);if(o===-1||o>=i)break;const n=this.parseTrakBox(o);n&&(e.tracks.push(n),n.type!=="video"||e.videoWidth||(e.videoWidth=n.videoWidth,e.videoHeight=n.videoHeight,e.videoRotation=n.videoRotation,e.videoCodec=n.codec,e.videoCodecPrivate=n.codecPrivate,e.videoFrameRate=n.videoFrameRate,n.timescale&&(e.timecodeScale=n.timescale)),n.type!=="audio"||e.audioCodec||(e.audioCodec=n.codec,e.audioCodecPrivate=n.codecPrivate,e.audioChannels=n.audioChannels,e.audioSampleRate=n.audioSampleRate)),a=o+this.view.getUint32(o,!1)}return this.details=e,e}async getTotalVideoFrameCount(e){var d;if(!(await this.getDetails()).tracks.find(l=>l.type==="video"))return 0;const t=this.findBox(0,"moov");if(t===-1)return 0;const r=this.findBox(t+8,"trak");if(r===-1)return 0;const i=this.findBox(r+8,"mdia");if(i===-1)return 0;const s=this.findBox(i+8,"minf");if(s===-1)return 0;const a=this.findBox(s+8,"stbl");if(a===-1)return 0;const o=this.findBox(a+8,"stsz");if(o===-1)return 0;const n=((d=this.view)==null?void 0:d.getUint32(o+16,!1))||0;return e&&e(1),n}async getVideoFrames(e){if(!(e!=null&&e.startTimestamp)&&!(e!=null&&e.maxFrames)&&this.cachedAllVideoFrames)return this.cachedAllVideoFrames;if(await this.loadFile(),!this.view)throw Error("Failed to load file");const t=await this.getDetails(),r=t.tracks.find(B=>B.type==="video");if(!r)return[];const i=[];if(this.findBox(0,"mdat")===-1)return[];const s=this.findBox(0,"moov");if(s===-1)return[];let a=this.findBox(s+8,"trak"),o=-1;for(;a!==-1;){const B=this.findBox(a+8,"mdia");if(B!==-1){const D=this.findBox(B+8,"hdlr");if(D!==-1&&this.isString(D+16,"vide")){o=a;break}}const A=this.view.getUint32(a,!1);a=this.findBox(a+A,"trak")}if(o===-1)return p.emit("[MP4Demuxer] No video track found in MP4 file","warn"),[];const n=o+8,d=this.findBox(n,"mdia");if(d===-1)return[];const l=d+8,c=this.findBox(l,"mdhd");let h=t.timecodeScale||1e3;if(c!==-1){const B=this.view.getUint8(c+8);B===0?h=this.view.getUint32(c+20,!1):B===1&&(h=this.view.getUint32(c+28,!1))}const m=this.findBox(l,"minf");if(m===-1)return[];const f=this.findBox(m+8,"stbl");if(f===-1)return[];const u=f+8,v=this.findBox(u,"stsz");let E=this.findBox(u,"stco"),F=-1,b=!1;E===-1&&(F=this.findBox(u,"co64"),F!==-1&&(E=F,b=!0));const S=this.findBox(u,"stsc"),y=this.findBox(u,"stts"),g=this.findBox(u,"stss"),x=this.findBox(u,"ctts");if(v===-1||E===-1)return[];const k=new Set;if(g!==-1){const B=this.view.getUint32(g+12,!1);let A=g+16;for(let D=0;B>D;D++){const R=this.view.getUint32(A,!1);k.add(R-1),A+=4}}else k.add(0);const $=this.view.getUint32(v+12,!1),M=this.view.getUint32(v+16,!1);p.emit(`[MP4Demuxer] getVideoFrames: sampleCount=${M} from stsz (stbl only, excludes moof fragments)`,"debug");const C=[];let P=0;if($===0){P=v+20;for(let B=0;M>B;B++){const A=this.view.getUint32(P,!1);C.push(A),P+=4}}else for(let B=0;M>B;B++)C.push($);const T=[],I=this.view.getUint32(E+12,!1);if(P=E+16,b)for(let B=0;I>B;B++){const A=this.view.getUint32(P,!1),D=this.view.getUint32(P+4,!1);A!==0&&p.emit(`[MP4Demuxer] co64 offset ${B} has non-zero high bits: ${A}`,"warn"),T.push(D),P+=8}else for(let B=0;I>B;B++){const A=this.view.getUint32(P,!1);T.push(A),P+=4}const V=[];if(S!==-1){const B=this.view.getUint32(S+12,!1);P=S+16;for(let A=0;B>A;A++){const D=this.view.getUint32(P,!1),R=this.view.getUint32(P+4,!1),H=this.view.getUint32(P+8,!1);V.push({firstChunk:D,samplesPerChunk:R,sampleDescriptionID:H}),P+=12}}const z=[];if(y!==-1){const B=this.view.getUint32(y+12,!1);let A=y+16;for(let D=0;B>D;D++){const R=this.view.getUint32(A,!1),H=this.view.getUint32(A+4,!1);A+=8;for(let N=0;R>N;N++)z.push(H)}}const O=[];if(x!==-1){const B=this.view.getUint8(x+8),A=this.view.getUint32(x+12,!1);let D=x+16;for(let R=0;A>R;R++){const H=this.view.getUint32(D,!1),N=this.view.getUint32(D+4,!1),W=B===1?this.view.getInt32(D+4,!1):2147483648>N?N:N-4294967296;D+=8;for(let K=0;H>K;K++)O.push(W)}}else for(let B=0;M>B;B++)O.push(0);const L=[];if(V.length>0){let B=0;for(let A=0;V.length>A;A++){const D=V[A],R=D.samplesPerChunk,H=V[A+1],N=H?H.firstChunk-2:I-1;for(let W=D.firstChunk-1;N>=W;W++){for(let K=0;R>K&&M>B;K++)L.push({chunkIndex:W,sampleIndexInChunk:K,firstSampleInChunk:B-K}),B++;if(B>=M)break}if(B>=M)break}M>L.length&&p.emit(`[MP4Demuxer] Lookup only covers ${L.length}/${M} samples`,"warn")}const G=M;let j=0;const Y=new Map;for(let B=0;G>B;B++){const A=C[B],D=z[B]||33,R=D/h*1e3;let H=-1,N=0;if(L.length>0&&L.length>B){const re=L[B];H=re.chunkIndex;for(let pe=re.firstSampleInChunk;B>pe;pe++)N+=C[pe]}else T.length>B&&(H=B,N=0);if(H===-1||H>=T.length)break;const W=T[H]+N,K=this.view.byteLength;if(0>W||0>A||W+A>K)break;const Q=new Uint8Array(0);Y.set(B,{offset:W,size:A});const ie=k.has(B),ee=O[B]||0;i.push({data:Q,timestamp:(j+ee)/h*1e3,duration:R,compositionOffset:ee/h*1e3,isKeyFrame:ie,isDisplayable:!0,trackNumber:r.number,originalFrameIndex:B}),j+=D}if(p.emit(`[MP4Demuxer] stbl frames extracted: ${i.length} of ${M} samples`,"debug"),this.detectFragmented(s)){const B=this.findBox(n,"tkhd");let A=1;if(B!==-1){const R=this.view.getUint8(B+8);A=this.view.getUint32(R===1?B+28:B+20,!1)}p.emit("[MP4Demuxer] Fragmented MP4 detected (mvex found), videoTrackId="+A,"debug");const D=await this.parseMoofFragments(A,h,i.length);p.emit(`[MP4Demuxer] moof frames: ${D.length}, total: ${i.length+D.length}`,"debug"),i.push(...D)}e!=null&&e.startTimestamp||e!=null&&e.maxFrames||(this.cachedAllVideoFrames=i);let q=i;if((e==null?void 0:e.startTimestamp)!==void 0){const B=e.startTimestamp;let A=-1;if(e!=null&&e.onlyKeyframes){for(let D=i.length-1;D>=0;D--){const R=i[D];if(R.timestamp>=0&&R.isKeyFrame&&B>=R.timestamp){A=D;break}}if(A===-1)for(let D=0;i.length>D;D++){const R=i[D];if(R.timestamp>=0&&R.isKeyFrame){A=D;break}}}else for(let D=0;i.length>D;D++){const R=i[D];if(R.timestamp>=0&&R.timestamp>=B){A=D;break}}if(0>A){let D=0;for(let R=0;i.length>R;R++)if(i[R].timestamp>=0){D=R;break}q=i.slice(D)}else q=i.slice(A)}if(e!=null&&e.onlyKeyframes&&(q=q.filter(B=>B.isKeyFrame)),q=q.filter(B=>B.timestamp>=0),(e==null?void 0:e.endTimestamp)!==void 0&&(e==null?void 0:e.onlyKeyframes)){const B=e.endTimestamp;q=q.filter(A=>B>A.timestamp)}(e==null?void 0:e.maxFrames)!==void 0&&(q=q.slice(0,e.maxFrames));for(const B of q){if(B.data.length>0||B.originalFrameIndex===void 0)continue;const A=Y.get(B.originalFrameIndex);if(!A)continue;const D=await this.view.readBytes(A.offset,A.size);if(B.data=D,t.videoCodec==="V_MPEG4/ISO/AVC"&&this.nalLengthSize>0&&D.length>this.nalLengthSize&&!B.isKeyFrame){let R=!1,H=0;for(;D.length>H+this.nalLengthSize;){const N=new DataView(D.buffer,D.byteOffset+H,this.nalLengthSize);let W=0;if(W=this.nalLengthSize===4?N.getUint32(0,!1):this.nalLengthSize===2?N.getUint16(0,!1):N.getUint8(0),H+this.nalLengthSize+W>D.length)break;const K=D.slice(H+this.nalLengthSize,H+this.nalLengthSize+W);if(this.getNALUnitType(K)===5){R=!0;break}H+=this.nalLengthSize+W}R&&(p.emit(`[MP4Demuxer] Frame ${B.originalFrameIndex} contains IDR but not in stss table, marking as keyframe`,"warn"),B.isKeyFrame=!0)}}return q}async getAudioFrames(e={}){if(await this.loadFile(),!this.view)throw Error("Failed to load file");const{startTimestamp:t,endTimestamp:r,maxFrames:i}=e,s=t??-1/0,a=r??1/0;if(!(await this.getDetails()).tracks.find(A=>A.type==="audio"))return[];const o=[],n=this.findBox(0,"moov");if(n===-1)return[];const d=n+this.view.getUint32(n,!1);let l=this.findBox(n+8,"trak",d),c=-1,h=0;for(;l!==-1;){const A=this.view.getUint32(l,!1),D=this.findBox(l+8,"mdia",l+A);if(D!==-1){const R=this.view.getUint32(D,!1),H=this.findBox(D+8,"hdlr",D+R);if(H!==-1&&this.isString(H+16,"soun")){c=l,h=A;break}}l=this.findBox(l+A,"trak",d)}if(c===-1)return[];const m=this.findBox(c+8,"mdia",c+h);if(m===-1)return[];const f=m+this.view.getUint32(m,!1),u=m+8,v=this.findBox(u,"minf",f);if(v===-1)return[];const E=this.view.getUint32(v,!1),F=this.findBox(v+8,"stbl",v+E);if(F===-1)return[];const b=F+this.view.getUint32(F,!1),S=F+8,y=this.findBox(u,"mdhd",f);let g=1e3;if(y!==-1){const A=this.view.getUint8(y+8);g=this.view.getUint32(A===0?y+20:y+28,!1)}const x=this.findBox(S,"stsz",b),k=this.findBox(S,"stts",b),$=this.findBox(S,"stsc",b);if(x===-1||k===-1)return[];const M=this.view.getUint32(x+12,!1),C=this.view.getUint32(x+16,!1),P=[];let T=0;if(M===0){T=x+20;for(let A=0;C>A;A++){const D=this.view.getUint32(T,!1);P.push(D),T+=4}}else for(let A=0;C>A;A++)P.push(M);let I=this.findBox(S,"stco",b),V=-1,z=!1;if(I===-1&&(V=this.findBox(S,"co64",b),V!==-1&&(I=V,z=!0)),I===-1)return[];const O=this.view.getUint32(I+12,!1),L=[];if(T=I+16,z)for(let A=0;O>A;A++){const D=this.view.getUint32(T,!1),R=this.view.getUint32(T+4,!1);D!==0&&p.emit(`[MP4Demuxer] Audio co64 offset ${A} has non-zero high bits: ${D}`,"warn"),L.push(R),T+=8}else for(let A=0;O>A;A++){const D=this.view.getUint32(T,!1);L.push(D),T+=4}const G=[];if($!==-1){const A=this.view.getUint32($+12,!1);T=$+16;for(let D=0;A>D;D++){const R=this.view.getUint32(T,!1),H=this.view.getUint32(T+4,!1),N=this.view.getUint32(T+8,!1);G.push({firstChunk:R,samplesPerChunk:H,sampleDescriptionID:N}),T+=12}}const j=[];if(G.length>0){let A=0;for(let D=0;G.length>D;D++){const R=G[D],H=R.samplesPerChunk,N=G[D+1],W=N?N.firstChunk-2:O-1;for(let K=R.firstChunk-1;W>=K;K++){for(let Q=0;H>Q&&C>A;Q++)j.push({chunkIndex:K,sampleIndexInChunk:Q,firstSampleInChunk:A-Q}),A++;if(A>=C)break}if(A>=C)break}}const Y=[];if(k!==-1){const A=this.view.getUint32(k+12,!1);let D=k+16;for(let R=0;A>R;R++){const H=this.view.getUint32(D,!1),N=this.view.getUint32(D+4,!1);D+=8;for(let W=0;H>W;W++)Y.push(N)}}let q=0;const B=this.view.byteLength;for(let A=0;C>A;A++){const D=P[A],R=Y[A]||1024,H=R/g*1e3,N=q/g*1e3;if(q+=R,s>=N+H)continue;if(N>=a)break;let W=-1,K=0;if(j.length>0&&j.length>A){const ee=j[A];W=ee.chunkIndex;for(let re=ee.firstSampleInChunk;A>re;re++)K+=P[re]}else L.length>A&&(W=A,K=0);if(W===-1||W>=L.length)break;const Q=L[W]+K;if(0>Q||0>D||Q+D>B)break;const ie=await this.view.readBytes(Q,D);if(o.push({data:ie,timestamp:N,duration:H,isKeyFrame:!0,trackNumber:2}),i!==void 0&&o.length>=i)break}return o}async loadFile(){return this.loadPromise||(this.loadPromise=(async()=>{this.view=new At(this.file),await this.loadMetadataRegions()})()),this.loadPromise}async loadMetadataRegions(){if(!this.view)return;const e=this.file.size;let t=0;for(;e>=t+8;){const r=Math.min(16,e-t),i=await this.view.readBytes(t,r),s=new DataView(i.buffer,i.byteOffset,i.byteLength);let a=s.getUint32(0,!1),o=8;if(a===1){if(16>i.byteLength)break;a=4294967296*s.getUint32(8,!1)+s.getUint32(12,!1),o=16}else a===0&&(a=e-t);if(o>a||t+a>e)break;String.fromCharCode(i[4],i[5],i[6],i[7])==="mdat"?await this.view.loadRange(t,o):await this.view.loadRange(t,a),t+=a}}findBox(e,t,r){if(!this.view)return-1;const i=r??this.view.byteLength;let s=e,a=0;for(;i>=s+8&&1e5>a;){a++;const o=this.view.getUint32(s,!1);let n=o;if(o===1){if(s+16>i){s+=1;continue}n=4294967296*this.view.getUint32(s+8,!1)+this.view.getUint32(s+12,!1)}else o===0&&(n=i-s);if(8>n||s+n>i)s+=1;else{if(this.isString(s+4,t))return s;s+=n}}return-1}isString(e,t){if(!this.view)return!1;for(let r=0;t.length>r;r++)if(this.view.getUint8(e+r)!==t.charCodeAt(r))return!1;return!0}parseTrakBox(e){if(!this.view)return null;const t=e+8,r=this.findBox(t,"tkhd");let i=1,s=0;if(r!==-1){const k=this.view.getUint8(r+8);i=this.view.getUint32(k===1?r+28:r+20,!1);const $=k===1?r+60:r+48;if(this.view.byteLength>=$+8){const C=this.view.getInt32($,!1),P=this.view.getInt32($+4,!1);C===0&&P===65536?s=90:C===-65536?s=180:C===0&&P===-65536&&(s=270)}}const a=this.findBox(t,"mdia");if(a===-1)return null;const o=a+8;let n;const d=this.findBox(o,"mdhd");if(d!==-1){const k=this.view.getUint8(d+8);k===0?n=this.view.getUint32(d+20,!1):k===1&&(n=this.view.getUint32(d+28,!1))}const l=this.findBox(o,"hdlr");let c="video";if(l!==-1){const k=String.fromCharCode(this.view.getUint8(l+16),this.view.getUint8(l+17),this.view.getUint8(l+18),this.view.getUint8(l+19));if(k==="soun")c="audio";else{if(k!=="vide")return null;c="video"}}const h=this.findBox(o,"minf");if(h===-1)return null;const m=this.findBox(h+8,"stbl");if(m===-1)return null;const f=m+8,u=this.findBox(f,"stsd");if(u===-1)return null;let v,E="",F=0,b=0,S=2,y=48e3,g=30;if(c==="video"){const k=this.findBox(f,"stts");if(k!==-1&&n!==void 0&&n>0&&this.view.getUint32(k+12,!1)>0){const $=this.view.getUint32(k+20,!1);if($>0){const M=n/$;1>M||M>240||(g=Math.round(100*M)/100)}}}const x=u+16;if(this.isString(x+4,"avc1")){E="V_MPEG4/ISO/AVC",F=this.view.getUint16(x+32,!1),b=this.view.getUint16(x+34,!1);const k=x+this.view.getUint32(x,!1);for(let $=x+78;k>=$+8;$++)if(this.isString($+4,"avcC")){const M=this.view.getUint32($,!1);if(M>=8&&k>=M+$){const C=M-8;if(C>0&&1e3>C){v=new Uint8Array(this.view.getBytes($+8,C));const P=this.parseAvcCBox(v);P?(this.avcCInfo=P,this.nalLengthSize=P.nalLengthSize,P.valid||p.emit("[MP4Demuxer] avcC box missing SPS or PPS data","warn")):p.emit("[MP4Demuxer] Failed to parse avcC box","warn")}break}}}else if(this.isString(x+4,"hvc1")||this.isString(x+4,"hev1")){E="V_MPEGH/ISO/HEVC",F=this.view.getUint16(x+32,!1),b=this.view.getUint16(x+34,!1);const k=x+this.view.getUint32(x,!1);for(let $=x+78;k>=$+8;$++)if(this.isString($+4,"hvcC")){const M=this.view.getUint32($,!1);if(M>=8&&k>=M+$){const C=M-8;C>0&&1e4>C&&(v=new Uint8Array(this.view.getBytes($+8,C)),p.emit("[MP4Demuxer] Found H.265/HEVC codec with hvcC box","debug"));break}}}else if(this.isString(x+4,"mp4a")){E="mp4a",S=this.view.getUint16(x+24,!1),y=this.view.getUint32(x+32,!1)>>>16;const k=x+this.view.getUint32(x,!1),$=this.findBox(x+36,"esds");if($!==-1&&k>$&&$>=x){const M=this.view.getUint32($,!1),C=M-8;if(C>0&&1e3>C&&(v=new Uint8Array(this.view.getBytes($+8,C))),y===0||y>96e3){const P=$+12,T=Math.min($+M,k);for(let I=P;T-5>I;I++)if(this.view.getUint8(I)===5){const V=this.view.getUint8(I+1);if(V>0&&T>=I+2+V){const z=(7&this.view.getUint8(I+2))<<1|(128&this.view.getUint8(I+3))>>7,O=[96e3,88200,64e3,48e3,44100,32e3,24e3,22050,16e3,12e3,11025,8e3,7350];O.length>z&&(y=O[z]);break}}}}else{const M=this.buildAacAudioSpecificConfig(y,S);M?(p.emit(`[MP4Demuxer] No esds box found - synthesizing AAC-LC AudioSpecificConfig (${y}Hz, ${S}ch)`,"debug"),v=M):p.emit("[MP4Demuxer] No esds box found for AAC audio - decoder may fail","warn")}}else if(c==="video"){const k=String.fromCharCode(this.view.getUint8(x+4),this.view.getUint8(x+5),this.view.getUint8(x+6),this.view.getUint8(x+7));p.emit(`[MP4Demuxer] Unrecognized video sample entry fourcc: '${k}'`,"warn"),E=k}return{number:i,type:c,codec:E,codecPrivate:v,timescale:n,videoWidth:c==="video"?F:void 0,videoHeight:c==="video"?b:void 0,videoRotation:c==="video"?s:void 0,videoFrameRate:c==="video"?g:void 0,audioChannels:c==="audio"?S:void 0,audioSampleRate:c==="audio"?y:void 0}}async getCodecCapabilities(){const e=await this.getDetails(),t=e.videoCodec||"";if(t==="V_VP8")return{videoCodec:"V_VP8",webCodecsCodec:"vp8",requiresKeyframeAfterConfigure:!1};if(t==="V_VP9")return{videoCodec:"V_VP9",webCodecsCodec:"vp09.00.10.08",webCodecsCodecVariants:["vp09.00.10.08","vp09.00.20.08","vp09.00.30.08","vp09.00.40.08","vp09.02.10.08","vp09.02.20.08"],requiresKeyframeAfterConfigure:!1};if(t==="V_AVC"||t==="V_MPEG4/ISO/AVC"){const r=e.videoCodecPrivate&&e.videoCodecPrivate.length>0;let i="avc1.42001e";if(r&&e.videoCodecPrivate.length>=4){const s=e.videoCodecPrivate[2],a=e.videoCodecPrivate[3];i=`avc1.${e.videoCodecPrivate[1].toString(16).padStart(2,"0")}${s.toString(16).padStart(2,"0")}${a.toString(16).padStart(2,"0")}`}return{videoCodec:t,webCodecsCodec:i,requiresKeyframeAfterConfigure:!r,supportsH264WithoutCodecPrivate:!1}}return t==="V_MPEGH/ISO/HEVC"||t==="V_MPEG-H/ISO/HEVC"?{videoCodec:t,webCodecsCodec:me(t,e.videoCodecPrivate),requiresKeyframeAfterConfigure:!1}:{videoCodec:t,webCodecsCodec:t,requiresKeyframeAfterConfigure:!1}}async getCodecFeatures(){return{supportsNativeH264Encoding:!0,supportsVP8Encoding:!1,supportsVP9Encoding:!0,supportsTranscoding:!0,outputContainers:["mp4"]}}parseAvcCBox(e){if(7>e.length)return p.emit("[MP4Demuxer] avcC data too short: "+e.length,"warn"),null;const t=e[0];t!==1&&p.emit("[MP4Demuxer] Unexpected avcC version: "+t,"warn");const r=e[1],i=e[2],s=e[3],a=1+(3&e[4]),o=31&e[5];let n=6,d=0;for(let l=0;o>l;l++){if(n+2>e.length)return p.emit("[MP4Demuxer] avcC SPS data incomplete","warn"),null;if(n+=2+(e[n]<<8|e[n+1]),n>e.length)return p.emit(`[MP4Demuxer] SPS ${l} extends beyond avcC data`,"warn"),null}return e.length>n&&(d=e[n]),{configurationVersion:t,profile:r,profileCompatibility:i,level:s,nalLengthSize:a,spsCount:o,ppsCount:d,valid:o>0&&d>0}}getNALUnitType(e){return e.length===0?0:31&e[0]}getAvcCInfo(){return this.avcCInfo}get codecType(){if(this.details){const e=this.details.videoCodec||"";if(e==="V_AVC"||e==="V_MPEG4/ISO/AVC"||e.toLowerCase().includes("avc")||e.toLowerCase().includes("h264")){const t=this.details.videoCodecPrivate;return t&&t.length>=2&&t[1]===100?"h264High":"h264Main"}if(e==="V_MPEGH/ISO/HEVC"||e==="V_MPEG-H/ISO/HEVC")return"h265"}return"unknown"}getFile(){return this.file}detectFragmented(e){return!!this.view&&this.findBox(e+8,"mvex")!==-1}async parseMoofFragments(e,t,r){if(!this.view)return[];const i=[],s=this.view.byteLength;let a=this.findBox(0,"moof");for(;a!==-1;){const o=this.view.getUint32(a,!1);if(8>o||a+o>s)break;const n=a+o;let d=this.findBox(a+8,"traf");for(;d!==-1&&n>d;){const l=this.view.getUint32(d,!1),c=d+8,h=d+l,m=this.findBox(c,"tfhd");if(m===-1||m>=h){d=this.findBox(d+l,"traf");continue}const f=16777215&this.view.getUint32(m+8,!1);if(this.view.getUint32(m+12,!1)!==e){d=this.findBox(d+l,"traf");continue}let u=m+16,v=0,E=0,F=0;1&f&&(u+=8),2&f&&(u+=4),8&f&&(v=this.view.getUint32(u,!1),u+=4),16&f&&(E=this.view.getUint32(u,!1),u+=4),32&f&&(F=this.view.getUint32(u,!1),u+=4);const b=this.findBox(c,"tfdt");let S=0;b!==-1&&h>b&&(S=this.view.getUint8(b+8)===1?4294967296*this.view.getUint32(b+12,!1)+this.view.getUint32(b+16,!1):this.view.getUint32(b+12,!1));const y=this.findBox(c,"trun");if(y===-1||y>=h){d=this.findBox(d+l,"traf");continue}const g=this.view.getUint8(y+8),x=16777215&this.view.getUint32(y+8,!1),k=this.view.getUint32(y+12,!1);let $=y+16,M=0;1&x&&(M=this.view.getInt32($,!1),$+=4),4&x&&($+=4);let C=a+M,P=S;for(let T=0;k>T;T++){let I=v,V=E,z=F,O=0;if(256&x&&(I=this.view.getUint32($,!1),$+=4),512&x&&(V=this.view.getUint32($,!1),$+=4),1024&x&&(z=this.view.getUint32($,!1),$+=4),2048&x&&(O=g===1?this.view.getInt32($,!1):this.view.getUint32($,!1),$+=4),0>=V||0>C||C+V>s)break;const L=await this.view.readBytes(C,V);i.push({data:L,timestamp:(P+O)/t*1e3,duration:I/t*1e3,compositionOffset:O/t*1e3,isKeyFrame:!(65536&z),isDisplayable:!0,trackNumber:e,originalFrameIndex:r+i.length}),C+=V,P+=I}d=this.findBox(d+l,"traf")}a=this.findBox(a+o,"moof")}return i}buildAacAudioSpecificConfig(e,t){const r=[96e3,88200,64e3,48e3,44100,32e3,24e3,22050,16e3,12e3,11025,8e3,7350].indexOf(e);if(r!==-1&&t>=1&&7>=t)return new Uint8Array([16|r>>1,(1&r)<<7|t<<3])}},Dt=class extends Te{},It=class extends Qe{},hi=class{constructor(e){w(this,"width");w(this,"height");w(this,"duration");w(this,"timecodeScale");w(this,"videoCodec");w(this,"videoCodecPrivate");w(this,"audioCodec");w(this,"audioCodecPrivate");w(this,"audioCodecState");w(this,"audioChannels");w(this,"audioSampleRate");w(this,"videoTrackName");w(this,"frames",[]);w(this,"tiledImages",[]);this.width=e.width,this.height=e.height,this.duration=e.duration,this.timecodeScale=e.timecodeScale||1e6,this.videoCodec=e.videoCodec||"V_VP8",this.videoCodecPrivate=e.videoCodecPrivate,this.audioCodec=e.audioCodec,this.audioCodecPrivate=e.audioCodecPrivate,this.audioCodecState=e.audioCodecState,this.audioChannels=e.audioChannels||2,this.audioSampleRate=e.audioSampleRate||44100,this.videoTrackName=e.videoTrackName||"Video",this.tiledImages=e.tiledImages||[]}setVideoCodec(e,t){this.videoCodec=e,t!==void 0&&(this.videoCodecPrivate=t)}setAudioCodec(e,t,r,i){this.audioCodec=e,t!==void 0&&(this.audioCodecPrivate=t),r!==void 0&&(this.audioSampleRate=r),i!==void 0&&(this.audioChannels=i)}addFrame(e){if((e.trackNumber||1)===1&&this.tiledImages.length>0){const t=this.getCompositeImagesForFrame(e.timestamp);t.length>0&&(e.tiledImages=t)}this.frames.push(e)}addFrames(e){this.frames.push(...e)}getCompositeImagesForFrame(e){return this.tiledImages.filter(t=>e>=t.startTimeMs&&t.startTimeMs+t.durationMs>e).sort((t,r)=>(t.zIndex||0)-(r.zIndex||0))}generateVideo(){let e=this.duration;if(this.frames.length>0){const t=this.frames.map(a=>a.timestamp),r=Math.min(...t),i=Math.max(...t),s=t.filter(a=>a>=0);e=i-(s.length>0?Math.min(...s):r),this.duration=e}try{const t=[];t.push(this.writeEBMLHeader()),t.push(this.writeSegment());const r=new Uint8Array(this.getTotalSize(t));let i=0;for(const s of t)r.set(s,i),i+=s.byteLength;return new Blob([r],{type:"video/webm"})}finally{}}writeEBMLHeader(){const e=[];e.push(this.writeElement(17030,this.writeUint(1))),e.push(this.writeElement(17143,this.writeUint(1))),e.push(this.writeElement(17138,this.writeUint(4))),e.push(this.writeElement(17139,this.writeUint(8))),e.push(this.writeElement(17026,this.writeString("webm"))),e.push(this.writeElement(236,new Uint8Array([0,0]))),e.push(this.writeElement(17031,this.writeUint(1))),e.push(this.writeElement(17029,this.writeUint(1)));const t=this.concatenate(e);return this.writeElement(440786851,t)}writeSegment(){const e=this.writeInfo(),t=this.writeTracks(),r=this.writeClusters(),i=this.writeDurationCues(),s=this.writeSeekHead(0,0,0);let a=s.length,o=a;a+=e.length;let n=a;a+=t.length;let d=a+r.length,l=this.writeSeekHead(o,n,d);Math.abs(l.length-s.length)>0&&(a=0,a+=l.length,o=a,a+=e.length,n=a,a+=t.length,d=a+r.length,l=this.writeSeekHead(o,n,d));const c=this.concatenate([l,e,t,r,i]),h=this.encodeElementId(408125543),m=new Uint8Array([1,255,255,255,255,255,255,255]),f=new Uint8Array(h.byteLength+m.byteLength+c.byteLength);let u=0;return f.set(h,u),u+=h.byteLength,f.set(m,u),u+=m.byteLength,f.set(c,u),f}writeSeekHead(e,t,r){const i=[],s=this.writeSeekEntry(357149030,e);i.push(s);const a=this.writeSeekEntry(374648427,t);i.push(a);const o=this.writeSeekEntry(475249519,r);i.push(o);const n=this.concatenate(i);return this.writeElement(290298740,n)}writeSeekEntry(e,t){const r=[],i=this.encodeElementId(e);return r.push(this.writeElement(21419,i)),r.push(this.writeElement(21420,this.writeUint(t))),this.writeElement(19899,this.concatenate(r))}writeDurationCues(){const e=[],t=[];for(let i=0;this.duration>=i;i+=1e4)t.push(i);t[t.length-1]!==this.duration&&t.push(this.duration);for(const i of t){if(i>this.duration)continue;const s=[];s.push(this.writeElement(179,this.writeUint(Math.floor(i))));const a=[];a.push(this.writeElement(247,this.writeUint(1))),a.push(this.writeElement(241,this.writeUint(0))),s.push(this.writeElement(183,this.concatenate(a))),e.push(this.writeElement(187,this.concatenate(s)))}const r=this.concatenate(e);return this.writeElement(475249519,r)}writeInfo(){const e=[];e.push(this.writeElement(2807729,this.writeUint(this.timecodeScale)));const t=this.writeFloat(this.duration);e.push(this.writeElement(17545,t)),e.push(this.writeElement(19840,this.writeString("Videolab"))),e.push(this.writeElement(22337,this.writeString("Created with Videolab")));const r=this.concatenate(e);return this.writeElement(357149030,r)}writeTracks(){const e=[],t=new Set;for(const i of this.frames)t.add(i.trackNumber||1);for(const i of Array.from(t).sort())i===1?e.push(this.writeVideoTrackEntry()):i===2&&e.push(this.writeAudioTrackEntry());const r=this.concatenate(e);return this.writeElement(374648427,r)}writeVideoTrackEntry(){const e=[];e.push(this.writeElement(215,this.writeUint(1))),e.push(this.writeElement(29637,this.writeUint(1))),e.push(this.writeElement(131,this.writeUint(1))),e.push(this.writeElement(134,this.writeString(this.videoCodec))),this.videoCodecPrivate&&e.push(this.writeElement(2459272,this.videoCodecPrivate)),e.push(this.writeElement(21358,this.writeString(this.videoTrackName)));const t=this.writeVideoSettings();e.push(this.writeElement(224,t));const r=this.concatenate(e);return this.writeElement(174,r)}writeAudioTrackEntry(){const e=[];e.push(this.writeElement(215,this.writeUint(2))),e.push(this.writeElement(29637,this.writeUint(2))),e.push(this.writeElement(131,this.writeUint(2))),e.push(this.writeElement(134,this.writeString(this.audioCodec||"A_UNCOMPRESSED"))),this.audioCodecState&&this.audioCodecState.byteLength>0?e.push(this.writeElement(25506,this.audioCodecState)):this.audioCodecPrivate&&this.audioCodecPrivate.byteLength>0&&e.push(this.writeElement(this.audioCodec==="A_VORBIS"?25506:2459272,this.audioCodecPrivate)),e.push(this.writeElement(21358,this.writeString("Audio")));const t=this.writeAudioSettings();e.push(this.writeElement(225,t));const r=this.concatenate(e);return this.writeElement(174,r)}writeAudioSettings(){const e=[];return e.push(this.writeElement(181,this.writeFloat(this.audioSampleRate))),e.push(this.writeElement(159,this.writeUint(this.audioChannels))),this.concatenate(e)}writeVideoSettings(){const e=[];return e.push(this.writeElement(176,this.writeUint(this.width))),e.push(this.writeElement(186,this.writeUint(this.height))),this.concatenate(e)}writeClusters(){var m;if(this.frames.length===0)return new Uint8Array(0);const e=[...this.frames].sort((f,u)=>f.timestamp-u.timestamp),t=e.filter(f=>(f.trackNumber||1)===1),r=e.filter(f=>f.trackNumber===2),i=t.length>0?Math.min(...t.map(f=>f.timestamp)):1/0,s=r.length>0?Math.min(...r.map(f=>f.timestamp)):1/0,a=e.map(f=>f.timestamp);let o=Math.min(...a);if(i-s>5e3)o=Math.min(s,i);else{const f=a.filter(u=>u>=0);f.length>0&&(o=Math.min(...f))}const n=e.map(f=>({...f,timestamp:f.timestamp-o})),d=[];let l=[],c=((m=n[0])==null?void 0:m.timestamp)??0;for(const f of n)f.timestamp-c>2e3&&l.length>0?(d.push(l),l=[f],c=f.timestamp):l.push(f);l.length>0&&d.push(l);const h=[];for(let f=0;d.length>f;f++){const u=d[f],v=Math.min(...u.map(b=>b.timestamp)),E=u.map(b=>({...b,timestamp:b.timestamp-v})),F=this.writeCluster(v,E);h.push(F)}return this.concatenate(h)}writeCluster(e,t){const r=[];r.push(this.writeElement(231,this.writeInt(Math.round(e*this.timecodeScale/1e6))));for(const s of t){const a=this.writeSimpleBlock(s,0);r.push(a)}const i=this.concatenate(r);return this.writeElement(524531317,i)}writeSimpleBlock(e,t){const r=e.trackNumber||1;let i=[];i=128>r?[128|r]:16384>r?[64|r>>8&63,255&r]:[32|r>>16&31,r>>8&255,255&r];const s=new Uint8Array(i.length+2+1+e.data.byteLength);let a=0;for(const n of i)s[a++]=n;const o=Math.round(e.timestamp-t);return s[a++]=o>>8&255,s[a++]=255&o,s[a++]=e.isKeyFrame?128:0,s.set(e.data,a),this.writeElement(163,s)}writeElement(e,t){const r=this.encodeElementId(e),i=this.encodeVarInt(t.byteLength),s=new Uint8Array(r.byteLength+i.byteLength+t.byteLength);let a=0;return s.set(r,a),a+=r.byteLength,s.set(i,a),a+=i.byteLength,s.set(t,a),s}encodeElementId(e){return 256>e?new Uint8Array([e]):65536>e?new Uint8Array([e>>8&255,255&e]):16777216>e?new Uint8Array([e>>16&255,e>>8&255,255&e]):new Uint8Array([e>>24&255,e>>16&255,e>>8&255,255&e])}encodeVarInt(e){return 128>e?new Uint8Array([128|e]):16384>e?new Uint8Array([64|e>>8&63,255&e]):2097152>e?new Uint8Array([32|e>>16&31,e>>8&255,255&e]):new Uint8Array([16|e>>24&15,e>>16&255,e>>8&255,255&e])}writeUint(e){return e===0?new Uint8Array([0]):256>e?new Uint8Array([e]):65536>e?new Uint8Array([e>>8,255&e]):16777216>e?new Uint8Array([e>>16,e>>8&255,255&e]):new Uint8Array([e>>24,e>>16&255,e>>8&255,255&e])}writeInt(e){return e>=-128&&128>e?new Uint8Array([255&e]):e>=-32768&&32768>e?new Uint8Array([e>>8&255,255&e]):new Uint8Array([e>>24&255,e>>16&255,e>>8&255,255&e])}writeFloat(e){const t=new ArrayBuffer(8);return new DataView(t).setFloat64(0,e,!1),new Uint8Array(t)}writeString(e){return new TextEncoder().encode(e)}concatenate(e){const t=e.reduce((s,a)=>s+a.byteLength,0),r=new Uint8Array(t);let i=0;for(const s of e)r.set(s,i),i+=s.byteLength;return r}getTotalSize(e){return e.reduce((t,r)=>t+r.byteLength,0)}},mi=class{constructor(e){w(this,"width");w(this,"height");w(this,"duration");w(this,"timecodeScale");w(this,"audioChannels");w(this,"audioSampleRate");w(this,"videoCodec");w(this,"audioCodec","mp4a");w(this,"videoCodecPrivate");w(this,"audioCodecPrivate");w(this,"frames",[]);w(this,"nalLengthSize",4);if(this.width=e.width,this.height=e.height,this.duration=e.duration,this.timecodeScale=e.timecodeScale||1e3,this.audioChannels=e.audioChannels||2,this.audioSampleRate=e.audioSampleRate||48e3,this.videoCodecPrivate=e.videoCodecPrivate,this.audioCodecPrivate=e.audioCodecPrivate,this.videoCodec=e.videoCodec||(()=>{throw Error("videoCodec must be specified in MP4EncodingOptions")})(),this.videoCodecPrivate&&this.getMP4CodecString(this.videoCodec)==="avc1"){const t=this.parseAvcCBox(this.videoCodecPrivate);t&&(this.nalLengthSize=t.nalLengthSize,t.valid||p.emit("[MP4Muxer] avcC box missing SPS or PPS data","debug"))}}addFrame(e){this.frames.push(e)}addFrames(e){this.frames.push(...e)}setVideoCodec(e,t){this.videoCodec=e,t&&(this.videoCodecPrivate=t,this.getMP4CodecString(e)!=="avc1"||5>t.length||(this.nalLengthSize=1+(3&t[4])))}setAudioCodec(e,t,r,i){this.audioCodec=e==="A_OPUS"||e.toLowerCase().includes("opus")?"Opus":e==="A_AAC"||e.toLowerCase().includes("aac")||e.toLowerCase().includes("mp4a")?"mp4a":e,t&&(this.audioCodecPrivate=t),r!==void 0&&(this.audioSampleRate=r),i!==void 0&&(this.audioChannels=i)}generateVideo(){const e=this.frames.filter(c=>(c.trackNumber||1)===1),t=this.frames.filter(c=>c.trackNumber===2);let r=0,i=0;if(e.length>0)for(const c of e){const h=c.timestamp+(c.duration||0);h>r&&(r=h)}t.length>0&&(i=1024*t.length/this.audioSampleRate*1e3);const s=Math.max(r,i);if(s>0&&(this.duration=s),p.emit(`[MP4Muxer] generateVideo: ${e.length} video frames, ${t.length} audio frames, videoDurationMs=${r.toFixed(1)}ms, audioDurationMs=${i.toFixed(1)}ms, actualDurationMs=${s.toFixed(1)}ms, this.duration=${this.duration.toFixed(1)}ms`,"debug"),e.length>0){const c=e[e.length-1];p.emit(`[MP4Muxer] lastVideoFrame: timestamp=${c.timestamp.toFixed(2)}ms, duration=${(c.duration||0).toFixed(2)}ms`,"debug")}const a=this.writeFtyp(),o=this.writeMovieBox(e,t,0),n=[a,this.writeMovieBox(e,t,a.byteLength+o.byteLength+8),this.writeMediaDataBox(e,t)],d=new Uint8Array(this.getTotalSize(n));let l=0;for(const c of n)d.set(c,l),l+=c.byteLength;return new Blob([d],{type:"video/mp4"})}writeFtyp(){const e=["isom","iso2","avc1"],t=new Uint8Array(28),r=new DataView(t.buffer,t.byteOffset,t.byteLength);let i=0;r.setUint32(i,28,!1),i+=4,this.writeString(t,i,"ftyp"),i+=4,this.writeString(t,i,"isom"),i+=4,r.setUint32(i,512,!1),i+=4;for(const s of e)this.writeString(t,i,s),i+=4;return t}writeMovieBox(e,t,r){const i=[];i.push(this.writeMvhd());let s=0;for(const n of e)s+=n.data.byteLength;e.length>0&&i.push(this.writeTrak(1,e,!0,r)),t.length>0&&i.push(this.writeTrak(2,t,!1,r+s)),i.push(this.writeMvex()),i.push(this.writeUdta());const a=new Uint8Array(this.getTotalSize(i)+8);let o=8;for(const n of i)a.set(n,o),o+=n.byteLength;return new DataView(a.buffer,a.byteOffset,8).setUint32(0,a.byteLength,!1),this.writeString(a,4,"moov"),a}writeMvhd(){const e=Math.floor(this.duration/1e3*this.timecodeScale),t=this.timecodeScale,r=new Uint8Array(108),i=new DataView(r.buffer,r.byteOffset,r.byteLength);let s=0;i.setUint32(s,108,!1),s+=4,this.writeString(r,s,"mvhd"),s+=4,i.setUint32(s,0,!1),s+=4,i.setUint32(s,Math.floor(Date.now()/1e3+2082844800),!1),s+=4,i.setUint32(s,Math.floor(Date.now()/1e3+2082844800),!1),s+=4,i.setUint32(s,t,!1),s+=4,i.setUint32(s,e,!1),s+=4,i.setUint32(s,65536,!1),s+=4,i.setUint16(s,256,!1),s+=2,s+=10;for(let a=0;9>a;a++)i.setUint32(s,a===0||a===4||a===8?65536:0,!1),s+=4;for(let a=0;6>a;a++)i.setUint32(s,0,!1),s+=4;return i.setUint32(s,3,!1),s+=4,r}writeTrak(e,t,r,i){const s=[];s.push(this.writeTkhd(e,r));const a=r?this.computeCttsShiftUnits(t):0;if(r){const d=this.writeEdtsForVideo(t,a);d&&s.push(d)}s.push(this.writeMdia(t,r,i,a));const o=new Uint8Array(this.getTotalSize(s)+8);let n=8;for(const d of s)o.set(d,n),n+=d.byteLength;return new DataView(o.buffer,o.byteOffset,8).setUint32(0,o.byteLength,!1),this.writeString(o,4,"trak"),o}computeCttsShiftUnits(e){let t=0,r=0;for(const i of e){const s=Math.round(i.timestamp/1e3*this.timecodeScale)-r;t>s&&(t=s),r+=Math.floor((i.duration||0)/1e3*this.timecodeScale)}return Math.max(0,-t)}writeEdtsForVideo(e,t){if(e.length===0||t===0)return null;let r=0;for(const d of e){const l=d.timestamp+(d.duration||0);l>r&&(r=l)}const i=Math.floor(r/1e3*this.timecodeScale),s=new Uint8Array(28),a=new DataView(s.buffer);let o=0;a.setUint32(o,28,!1),o+=4,this.writeString(s,o,"elst"),o+=4,a.setUint32(o,0,!1),o+=4,a.setUint32(o,1,!1),o+=4,a.setUint32(o,i,!1),o+=4,a.setUint32(o,t,!1),o+=4,a.setUint32(o,65536,!1);const n=new Uint8Array(36);return new DataView(n.buffer).setUint32(0,36,!1),this.writeString(n,4,"edts"),n.set(s,8),n}writeTkhd(e,t){const r=Math.floor(this.duration/1e3*this.timecodeScale),i=new Uint8Array(92),s=new DataView(i.buffer,i.byteOffset,i.byteLength);let a=0;s.setUint32(a,92,!1),a+=4,this.writeString(i,a,"tkhd"),a+=4,s.setUint32(a,15,!1),a+=4,s.setUint32(a,Math.floor(Date.now()/1e3+2082844800),!1),a+=4,s.setUint32(a,Math.floor(Date.now()/1e3+2082844800),!1),a+=4,s.setUint32(a,e,!1),a+=4,s.setUint32(a,0,!1),a+=4,s.setUint32(a,r,!1),a+=4,a+=8,s.setUint16(a,0,!1),a+=2,s.setUint16(a,0,!1),a+=2,s.setUint16(a,t?0:256,!1),a+=2,a+=2;for(let o=0;9>o;o++)s.setUint32(a,o===0||o===4||o===8?65536:0,!1),a+=4;return t?(s.setUint32(a,this.width<<16,!1),a+=4,s.setUint32(a,this.height<<16,!1)):(s.setUint32(a,0,!1),a+=4,s.setUint32(a,0,!1)),i}writeMdia(e,t,r,i=0){const s=[];s.push(this.writeMdhd(t)),s.push(this.writeHdlr(t)),s.push(this.writeMinf(e,t,r,i));const a=new Uint8Array(this.getTotalSize(s)+8);let o=8;for(const n of s)a.set(n,o),o+=n.byteLength;return new DataView(a.buffer,a.byteOffset,8).setUint32(0,a.byteLength,!1),this.writeString(a,4,"mdia"),a}writeMdhd(e){const t=e?this.timecodeScale:this.audioSampleRate,r=Math.floor(this.duration/1e3*t),i=new Uint8Array(32),s=new DataView(i.buffer,i.byteOffset,i.byteLength);let a=0;return s.setUint32(a,32,!1),a+=4,this.writeString(i,a,"mdhd"),a+=4,s.setUint32(a,0,!1),a+=4,s.setUint32(a,Math.floor(Date.now()/1e3+2082844800),!1),a+=4,s.setUint32(a,Math.floor(Date.now()/1e3+2082844800),!1),a+=4,s.setUint32(a,t,!1),a+=4,s.setUint32(a,r,!1),i}writeHdlr(e){const t=e?"vide":"soun",r=e?"VideoHandler":"SoundHandler",i=32+r.length+1,s=new Uint8Array(i),a=new DataView(s.buffer,s.byteOffset,s.byteLength);let o=0;a.setUint32(o,i,!1),o+=4,this.writeString(s,o,"hdlr"),o+=4,a.setUint32(o,0,!1),o+=4,a.setUint32(o,0,!1),o+=4,this.writeString(s,o,t),o+=4;for(let n=0;3>n;n++)a.setUint32(o,0,!1),o+=4;return this.writeString(s,o,r),s}writeMinf(e,t,r,i=0){const s=[];s.push(t?this.writeVmhd():this.writeSmhd()),s.push(this.writeDinf()),s.push(this.writeStbl(e,t,r,i));const a=new Uint8Array(this.getTotalSize(s)+8);let o=8;for(const n of s)a.set(n,o),o+=n.byteLength;return new DataView(a.buffer,a.byteOffset,8).setUint32(0,a.byteLength,!1),this.writeString(a,4,"minf"),a}writeVmhd(){const e=new Uint8Array(20),t=new DataView(e.buffer,e.byteOffset,e.byteLength);let r=0;return t.setUint32(r,20,!1),r+=4,this.writeString(e,r,"vmhd"),r+=4,t.setUint32(r,1,!1),r+=4,t.setUint16(r,0,!1),r+=2,t.setUint16(r,0,!1),r+=2,t.setUint16(r,0,!1),e}writeSmhd(){const e=new Uint8Array(16),t=new DataView(e.buffer,e.byteOffset,e.byteLength);let r=0;return t.setUint32(r,16,!1),r+=4,this.writeString(e,r,"smhd"),r+=4,t.setUint32(r,0,!1),r+=4,t.setUint16(r,0,!1),e}writeDinf(){const e=new Uint8Array(28),t=new DataView(e.buffer,e.byteOffset,e.byteLength);let r=0;t.setUint32(r,28,!1),r+=4,this.writeString(e,r,"dref"),r+=4,t.setUint32(r,0,!1),r+=4,t.setUint32(r,1,!1),r+=4;const i=new Uint8Array(12),s=new DataView(i.buffer,i.byteOffset,i.byteLength);s.setUint32(0,12,!1),this.writeString(i,4,"url "),s.setUint32(8,1,!1),e.set(i,r);const a=new Uint8Array(8+e.byteLength);return new DataView(a.buffer,a.byteOffset,8).setUint32(0,a.byteLength,!1),this.writeString(a,4,"dinf"),a.set(e,8),a}writeStbl(e,t,r,i=0){const s=[];s.push(this.writeStsd(t)),s.push(this.writeStts(e,t)),s.push(this.writeStsc(e)),s.push(this.writeStsz(e)),s.push(this.writeStco(r));const a=this.getMP4CodecString(this.videoCodec);if(t&&(a==="avc1"||a==="hev1")){const d=this.writeStss(e);d&&s.push(d);const l=this.writeCtts(e,i);l&&s.push(l)}const o=new Uint8Array(this.getTotalSize(s)+8);let n=8;for(const d of s)o.set(d,n),n+=d.byteLength;return new DataView(o.buffer,o.byteOffset,8).setUint32(0,o.byteLength,!1),this.writeString(o,4,"stbl"),o}writeStsd(e){let t;t=e?this.writeVideoSampleEntry():this.writeAudioSampleEntry();const r=16+t.byteLength,i=new Uint8Array(r),s=new DataView(i.buffer,i.byteOffset,i.byteLength);let a=0;return s.setUint32(a,r,!1),a+=4,this.writeString(i,a,"stsd"),a+=4,s.setUint32(a,0,!1),a+=4,s.setUint32(a,1,!1),a+=4,i.set(t,a),i}getMP4CodecString(e){const t=e.toLowerCase();return t.includes("avc")||t==="v_avc"||t==="v_mpeg4/iso/avc"?"avc1":t.includes("hevc")||t==="v_mpegh/iso/hevc"||t==="v_mpeg-h/iso/hevc"||t.startsWith("hev1")||t.startsWith("hvc1")?"hev1":t.includes("vp8")||t==="v_vp8"?"vp80":t.includes("vp9")||t==="v_vp9"?"vp09":e.length===4?e:(p.emit(`[MP4Muxer] Unknown codec ${e}, defaulting to 'avc1'`,"debug"),"avc1")}writeVideoSampleEntry(){const e=this.getMP4CodecString(this.videoCodec),t=e==="hev1";let r=null;e==="avc1"&&this.videoCodecPrivate?r=this.writeAvcCBox(this.videoCodecPrivate):t&&this.videoCodecPrivate&&(r=this.writeHvcCBox(this.videoCodecPrivate));const i=86+(r?r.byteLength:0),s=new Uint8Array(i),a=new DataView(s.buffer,s.byteOffset,s.byteLength);let o=0;return a.setUint32(o,i,!1),o+=4,this.writeString(s,o,e),o+=4,o+=6,a.setUint16(o,1,!1),o+=2,o+=16,a.setUint16(o,this.width,!1),o+=2,a.setUint16(o,this.height,!1),o+=2,a.setUint32(o,4718592,!1),o+=4,a.setUint32(o,4718592,!1),o+=4,a.setUint32(o,0,!1),o+=4,a.setUint16(o,1,!1),o+=2,o+=32,a.setUint16(o,24,!1),o+=2,a.setUint16(o,65535,!1),o+=2,r&&s.set(r,o),s}writeAvcCBox(e){const t=this.parseAvcCBox(e);t?t.valid||p.emit("[MP4Muxer] avcC missing SPS or PPS, video may not play correctly","debug"):p.emit("[MP4Muxer] Invalid avcC data, writing anyway","debug");const r=8+e.byteLength,i=new Uint8Array(r);return new DataView(i.buffer,i.byteOffset,8).setUint32(0,r,!1),this.writeString(i,4,"avcC"),i.set(e,8),i}writeHvcCBox(e){const t=8+e.byteLength,r=new Uint8Array(t);return new DataView(r.buffer,r.byteOffset,8).setUint32(0,t,!1),this.writeString(r,4,"hvcC"),r.set(e,8),r}writeAudioSampleEntry(){return this.audioCodec==="Opus"?this.writeOpusSampleEntry():this.writeMP4AudioSampleEntry()}writeOpusSampleEntry(){let e=null;this.audioCodecPrivate?e=this.writeDOpsBox(this.audioCodecPrivate):p.emit("[MP4Muxer] No Opus codec private data (dOps/OpusHead) - audio may not play correctly","debug");const t=36+(e?e.byteLength:0),r=new Uint8Array(t),i=new DataView(r.buffer,r.byteOffset,r.byteLength);let s=0;return i.setUint32(s,t,!1),s+=4,this.writeString(r,s,"Opus"),s+=4,s+=6,i.setUint16(s,1,!1),s+=2,i.setUint16(s,0,!1),s+=2,i.setUint16(s,0,!1),s+=2,i.setUint32(s,0,!1),s+=4,i.setUint16(s,this.audioChannels,!1),s+=2,i.setUint16(s,16,!1),s+=2,i.setUint16(s,0,!1),s+=2,i.setUint16(s,0,!1),s+=2,i.setUint32(s,3145728e3,!1),s+=4,e&&(r.set(e,s),s+=e.byteLength),r}writeMP4AudioSampleEntry(){let e=null;this.audioCodecPrivate?e=this.writeEsdsBox(this.audioCodecPrivate):p.emit("[MP4Muxer] No audio codec private data (esds) - audio may not play correctly","debug");const t=36+(e?e.byteLength:0),r=new Uint8Array(t),i=new DataView(r.buffer,r.byteOffset,r.byteLength);let s=0;return i.setUint32(s,t,!1),s+=4,this.writeString(r,s,"mp4a"),s+=4,s+=6,i.setUint16(s,1,!1),s+=2,i.setUint16(s,0,!1),s+=2,i.setUint16(s,0,!1),s+=2,i.setUint32(s,0,!1),s+=4,i.setUint16(s,this.audioChannels,!1),s+=2,i.setUint16(s,16,!1),s+=2,i.setUint16(s,0,!1),s+=2,i.setUint16(s,0,!1),s+=2,i.setUint32(s,65536*this.audioSampleRate,!1),s+=4,e&&(r.set(e,s),s+=e.byteLength),r}writeEsdsBox(e){const t=e,r=t.byteLength,i=15+(2+r),s=5+i+3,a=8+(4+s),o=new Uint8Array(a),n=new DataView(o.buffer,o.byteOffset,o.byteLength);let d=0;return n.setUint32(d,a,!1),d+=4,this.writeString(o,d,"esds"),d+=4,n.setUint32(d,0,!1),d+=4,o[d++]=3,o[d++]=s-2,n.setUint16(d,0,!1),d+=2,o[d++]=0,o[d++]=4,o[d++]=i-2,o[d++]=64,o[d++]=21,n.setUint8(d++,0),n.setUint16(d,0,!1),d+=2,n.setUint32(d,128e3,!1),d+=4,n.setUint32(d,128e3,!1),d+=4,o[d++]=5,o[d++]=r,o.set(t,d),d+=r,o[d++]=6,o[d++]=1,o[d++]=2,o}writeDOpsBox(e){let t;t=19>e.length||e[0]!==79||e[1]!==112||e[2]!==117||e[3]!==115||e[4]!==72||e[5]!==101||e[6]!==97||e[7]!==100?e:e.slice(8);const r=8+t.byteLength,i=new Uint8Array(r);return new DataView(i.buffer,i.byteOffset,8).setUint32(0,r,!1),this.writeString(i,4,"dOps"),i.set(t,8),i}writeStts(e,t){if(e.length===0){const l=new Uint8Array(16),c=new DataView(l.buffer,l.byteOffset,l.byteLength);let h=0;return c.setUint32(h,16,!1),h+=4,this.writeString(l,h,"stts"),h+=4,c.setUint32(h,0,!1),h+=4,c.setUint32(h,0,!1),l}const r=t?this.timecodeScale:this.audioSampleRate,i=[];for(let d=0;e.length>d;d++){let l;l=t||this.audioCodec!=="mp4a"&&this.audioCodec!=="A_AAC"?Math.floor((e[d].duration||0)/1e3*r):1024,i.length>0&&i[i.length-1].sampleDuration===l?i[i.length-1].sampleCount++:i.push({sampleCount:1,sampleDuration:l})}const s=16+8*i.length,a=new Uint8Array(s),o=new DataView(a.buffer,a.byteOffset,a.byteLength);let n=0;o.setUint32(n,s,!1),n+=4,this.writeString(a,n,"stts"),n+=4,o.setUint32(n,0,!1),n+=4,o.setUint32(n,i.length,!1),n+=4;for(const d of i)o.setUint32(n,d.sampleCount,!1),n+=4,o.setUint32(n,d.sampleDuration,!1),n+=4;return a}writeStsc(e){const t=16+(e.length>0?12:0),r=new Uint8Array(t),i=new DataView(r.buffer,r.byteOffset,r.byteLength);let s=0;return i.setUint32(s,t,!1),s+=4,this.writeString(r,s,"stsc"),s+=4,i.setUint32(s,0,!1),s+=4,e.length>0?(i.setUint32(s,1,!1),s+=4,i.setUint32(s,1,!1),s+=4,i.setUint32(s,e.length,!1),s+=4,i.setUint32(s,1,!1)):i.setUint32(s,0,!1),r}writeStsz(e){const t=20+4*e.length,r=new Uint8Array(t),i=new DataView(r.buffer,r.byteOffset,r.byteLength);let s=0;i.setUint32(s,t,!1),s+=4,this.writeString(r,s,"stsz"),s+=4,i.setUint32(s,0,!1),s+=4,i.setUint32(s,0,!1),s+=4,i.setUint32(s,e.length,!1),s+=4;for(const a of e)i.setUint32(s,a.data.byteLength,!1),s+=4;return r}writeStco(e){const t=new Uint8Array(20),r=new DataView(t.buffer,t.byteOffset,t.byteLength);let i=0;return r.setUint32(i,20,!1),i+=4,this.writeString(t,i,"stco"),i+=4,r.setUint32(i,0,!1),i+=4,r.setUint32(i,1,!1),i+=4,r.setUint32(i,e,!1),t}writeStss(e){const t=this.getMP4CodecString(this.videoCodec)==="hev1",r=[];for(let n=0;e.length>n;n++){const d=e[n];if(t)d.isKeyFrame&&r.push(n+1);else if(d.data.byteLength>this.nalLengthSize){let l=!1,c=0;for(;d.data.byteLength>c+this.nalLengthSize;){const h=new DataView(d.data.buffer,d.data.byteOffset+c,this.nalLengthSize);let m=0;if(m=this.nalLengthSize===4?h.getUint32(0,!1):this.nalLengthSize===2?h.getUint16(0,!1):h.getUint8(0),c+this.nalLengthSize+m>d.data.byteLength)break;const f=d.data.slice(c+this.nalLengthSize,c+this.nalLengthSize+m);this.getNALUnitType(f)===5&&(l=!0),c+=this.nalLengthSize+m}l&&r.push(n+1)}}if(r.length===0)return p.emit("[MP4Muxer] No keyframes found in stream - video may not be seekable","debug"),null;const i=16+4*r.length,s=new Uint8Array(i),a=new DataView(s.buffer,s.byteOffset,s.byteLength);let o=0;a.setUint32(o,i,!1),o+=4,this.writeString(s,o,"stss"),o+=4,a.setUint32(o,0,!1),o+=4,a.setUint32(o,r.length,!1),o+=4;for(const n of r)a.setUint32(o,n,!1),o+=4;return s}writeCtts(e,t=0){const r=[];let i,s=0,a=0,o=!1;for(const h of e){const m=Math.round(h.timestamp/1e3*this.timecodeScale)-a+t;m!==0&&(o=!0),a+=Math.floor((h.duration||0)/1e3*this.timecodeScale),i===void 0?(i=m,s=1):m===i?s++:(r.push({sampleCount:s,sampleOffset:i}),i=m,s=1)}if(s>0&&i!==void 0&&r.push({sampleCount:s,sampleOffset:i}),!o||r.length===0)return null;const n=16+8*r.length,d=new Uint8Array(n),l=new DataView(d.buffer,d.byteOffset,d.byteLength);let c=0;l.setUint32(c,n,!1),c+=4,this.writeString(d,c,"ctts"),c+=4,l.setUint32(c,0,!1),c+=4,l.setUint32(c,r.length,!1),c+=4;for(const h of r)l.setUint32(c,h.sampleCount,!1),c+=4,l.setUint32(c,h.sampleOffset,!1),c+=4;return d}writeMvex(){const e=new Uint8Array(16),t=new DataView(e.buffer,e.byteOffset,e.byteLength);let r=0;return t.setUint32(r,16,!1),r+=4,this.writeString(e,r,"mvex"),r+=4,t.setUint32(r,0,!1),e}writeMediaDataBox(e,t){let r=8;for(const a of e)r+=a.data.byteLength;for(const a of t)r+=a.data.byteLength;const i=new Uint8Array(r);let s=0;new DataView(i.buffer,i.byteOffset,8).setUint32(s,r,!1),s+=4,this.writeString(i,s,"mdat"),s=8;for(const a of e)i.set(a.data,s),s+=a.data.byteLength;for(const a of t)i.set(a.data,s),s+=a.data.byteLength;return i}writeUdta(){const e=new TextEncoder().encode("Created with Videolab"),t=16+e.byteLength,r=new Uint8Array(t),i=new DataView(r.buffer,r.byteOffset,r.byteLength);i.setUint32(0,t,!1),this.writeString(r,4,"data"),i.setUint32(8,1,!1),i.setUint32(12,0,!1),r.set(e,16);const s=8+r.byteLength,a=new Uint8Array(s);new DataView(a.buffer,a.byteOffset,a.byteLength).setUint32(0,s,!1),a[4]=169,a[5]=116,a[6]=111,a[7]=111,a.set(r,8);const o=8+a.byteLength,n=new Uint8Array(o);new DataView(n.buffer,n.byteOffset,n.byteLength).setUint32(0,o,!1),this.writeString(n,4,"ilst"),n.set(a,8);const d=new Uint8Array(33),l=new DataView(d.buffer,d.byteOffset,d.byteLength);l.setUint32(0,33,!1),this.writeString(d,4,"hdlr"),l.setUint32(8,0,!1),l.setUint32(12,0,!1),this.writeString(d,16,"mdir");const c=12+d.byteLength+n.byteLength,h=new Uint8Array(c),m=new DataView(h.buffer,h.byteOffset,h.byteLength);m.setUint32(0,c,!1),this.writeString(h,4,"meta"),m.setUint32(8,0,!1),h.set(d,12),h.set(n,12+d.byteLength);const f=8+h.byteLength,u=new Uint8Array(f);return new DataView(u.buffer,u.byteOffset,u.byteLength).setUint32(0,f,!1),this.writeString(u,4,"udta"),u.set(h,8),u}writeString(e,t,r){for(let i=0;Math.min(4,r.length)>i;i++)e[t+i]=r.charCodeAt(i)}getTotalSize(e){return e.reduce((t,r)=>t+r.byteLength,0)}parseAvcCBox(e){if(7>e.length)return null;const t=e[0],r=e[1],i=e[2],s=e[3],a=1+(3&e[4]),o=31&e[5];let n=6,d=0;for(let l=0;o>l;l++){if(n+2>e.length)return null;n+=2+(e[n]<<8|e[n+1])}return e.length>n&&(d=e[n]),{configurationVersion:t,profile:r,profileCompatibility:i,level:s,nalLengthSize:a,spsCount:o,ppsCount:d,valid:o>0&&d>0}}getNALUnitType(e){return e.length===0?0:31&e[0]}},ui=class{constructor(e){w(this,"decoder",null);w(this,"config");w(this,"decodedFrames",new Map);w(this,"requiresKeyframeAfterConfigure",!1);w(this,"seenFirstKeyframe",!1);w(this,"pendingDecodes",new Set);this.config=e,this.requiresKeyframeAfterConfigure=e.requiresKeyframeAfterConfigure??!1}async initialize(){if(!this.decoder)try{let e=[];this.config.codecType==="vp9"?(e=[this.config.codec,"vp09.00.10.08","vp09.00.20.08","vp09.00.30.08"],e=[...new Set(e)]):e=[this.config.codec];let t=null;for(const i of e)try{const s={codec:i,codedWidth:this.config.width,codedHeight:this.config.height,description:this.config.description};if(!(await VideoDecoder.isConfigSupported(s)).supported)continue;const a={codec:i,codedWidth:this.config.width,codedHeight:this.config.height,description:this.config.description,...Se(this.config.codecType)&&{optimizeForLatency:!0}};return this.decoder=new VideoDecoder({output:this.handleDecodedFrame.bind(this),error(o){p.emit("Frame decoder error: "+o.message,"error")}}),void this.decoder.configure(a)}catch(s){t=s;continue}const r=`Codec ${this.config.codec} is not supported by this browser`;throw p.emit(r,"error"),t||Error(r)}catch(e){const t=Ee(e);throw p.emit("Failed to initialize frame decoder: "+t,"error"),e}}async decodeFrame(e,t,r){if(this.decoder||await this.initialize(),this.requiresKeyframeAfterConfigure&&!this.seenFirstKeyframe){if(!r)throw Error(`Decoder requires a keyframe after configure(). Frame at ${t}ms is not a keyframe.`);this.seenFirstKeyframe=!0}const i=performance.now();return new Promise((s,a)=>{const o=setTimeout(()=>{const d=performance.now()-i;this.pendingDecodes.delete(t),p.emit(`Frame decode timeout after ${Math.round(d)}ms at ${t}ms`,"error"),a(Error(`Frame decoding timeout for timestamp ${t}ms (keyframe=${r}) after ${d}ms`))},3e4),n=()=>{const d=this.decodedFrames.get(t);d?(clearTimeout(o),this.decodedFrames.delete(t),this.pendingDecodes.delete(t),s(d)):requestAnimationFrame(n)};try{if(!this.decoder||this.decoder.state==="closed")throw Error("Decoder is closed");const d=new EncodedVideoChunk({type:r?"key":"delta",timestamp:t,data:e});this.pendingDecodes.add(t),this.decoder.decode(d),requestAnimationFrame(n)}catch(d){clearTimeout(o),this.pendingDecodes.delete(t);const l=Ee(d);p.emit(`Failed to decode frame at ${t}ms: ${l}`,"error"),a(Error(`Failed to decode frame at ${t}ms: ${l}`))}})}handleDecodedFrame(e){const t=e.timestamp;createImageBitmap(e).then(r=>{let i=null;for(const s of this.pendingDecodes)if(1>Math.abs(s-t)){i=s;break}this.decodedFrames.set(i!==null?i:t,r)}).catch(r=>{p.emit(`Failed to create bitmap from frame at ${t}ms: ${r.message}`,"error")}).finally(()=>{e.close()})}close(){this.decoder&&(this.decoder.close(),this.decoder=null),this.decodedFrames.clear()}},fi=class{constructor(e,t){w(this,"decoder",null);w(this,"encoder",null);w(this,"decodedFrames",[]);w(this,"encodedFrames",[]);w(this,"isInitialized",!1);w(this,"isEncoderInitialized",!1);w(this,"isClosed",!1);w(this,"bitmapPromises",[]);w(this,"codedWidth");w(this,"codedHeight");this.codedWidth=e||1920,this.codedHeight=t||1080}async initialize(){if(!this.isInitialized)try{if(!("VideoDecoder"in window))throw Error("WebCodecs API not supported in this browser");const e={codec:"vp8",codedWidth:this.codedWidth,codedHeight:this.codedHeight};if(this.decoder=new VideoDecoder({output:this.handleDecodedFrame.bind(this),error:t=>{p.emit("VP8 decoder error: "+t.message,"error"),this.isClosed=!0}}),!(await VideoDecoder.isConfigSupported(e)).supported)throw Error("VP8 codec not supported by this browser");this.decoder.configure(e),this.isInitialized=!0}catch(e){throw p.emit("Failed to initialize VP8 decoder: "+(e instanceof Error?e.message:e+""),"error"),e}}isUsable(){return!this.isClosed&&this.isInitialized&&this.decoder!==null}async decodeFrame(e,t,r,i,s){if(!this.decoder)throw Error("Decoder not initialized");if(this.isClosed)throw Error("Decoder has been closed");try{const a=new EncodedVideoChunk({type:r?"key":"delta",timestamp:Math.round(1e3*t),duration:Math.round(1e3*(s||33)),data:e});this.decoder.decode(a)}catch(a){throw a instanceof Error&&a.message&&a.message.includes("closed codec")&&(this.isClosed=!0),p.emit("Failed to decode VP8 frame: "+(a instanceof Error?a.message:a+""),"error"),a}}async flush(){if(this.decoder)try{await this.decoder.flush()}catch(e){p.emit("Failed to flush VP8 decoder: "+(e instanceof Error?e.message:e+""),"error")}await Promise.all(this.bitmapPromises)}getDecodedFrames(){return this.decodedFrames}clearFrames(){this.decodedFrames=[]}isFrameDisplayable(){return!0}handleDecodedFrame(e){const t=e.timestamp/1e3,r=createImageBitmap(e).then(i=>{0>t?i.close():this.decodedFrames.push({bitmap:i,timestamp:t}),e.close()}).catch(i=>{p.emit("Failed to create bitmap from VP8 frame: "+(i instanceof Error?i.message:i+""),"error"),e.close()});this.bitmapPromises.push(r)}async initializeEncoder(e){if(!this.isEncoderInitialized)try{if(!("VideoEncoder"in window))throw Error("WebCodecs VideoEncoder API not supported in this browser");const t={codec:"vp8",width:e.width,height:e.height,displayWidth:e.width,displayHeight:e.height,bitrate:e.bitrate||25e5,framerate:e.framerate||30};if(this.encoder=new VideoEncoder({output:r=>{const i={data:new Uint8Array(r.byteLength),timestamp:r.timestamp/1e3,isKeyFrame:r.type==="key",duration:r.duration?r.duration/1e3:33.33};r.copyTo(i.data),this.encodedFrames.push(i)},error:r=>{p.emit("VP8 encoder error: "+r.message,"error"),this.isEncoderInitialized=!1}}),!(await VideoEncoder.isConfigSupported(t)).supported)throw Error("VP8 encoding not supported by this browser");this.encoder.configure(t),this.isEncoderInitialized=!0}catch(t){throw p.emit("Failed to initialize VP8 encoder: "+(t instanceof Error?t.message:t+""),"error"),t}}isEncoderReady(){return this.isEncoderInitialized&&this.encoder!==null&&this.encoder.state==="configured"}async encodeFrame(e,t,r=!1){if(!this.encoder)throw Error("Encoder not initialized");try{this.encoder.encode(e,{keyFrame:r})}catch(i){throw p.emit("Failed to encode VP8 frame: "+(i instanceof Error?i.message:i+""),"error"),i}}async flushEncoder(){if(this.encoder&&this.isEncoderInitialized)try{await this.encoder.flush()}catch(e){p.emit("Failed to flush VP8 encoder: "+(e instanceof Error?e.message:e+""),"error")}}getEncodedFrames(){return this.encodedFrames}getCodecPrivateData(){return null}close(){if(!this.isClosed){if(this.decoder&&this.decoder.state!=="closed"){try{this.decoder.close()}catch{}this.decoder=null}if(this.encoder&&this.encoder.state!=="closed"){try{this.encoder.close()}catch{}this.encoder=null}this.decodedFrames=[],this.encodedFrames=[],this.bitmapPromises=[],this.isInitialized=!1,this.isEncoderInitialized=!1,this.isClosed=!0}}},pi=class{constructor(e,t){w(this,"decoder",null);w(this,"encoder",null);w(this,"decodedFrames",[]);w(this,"encodedFrames",[]);w(this,"isInitialized",!1);w(this,"isEncoderInitialized",!1);w(this,"isClosed",!1);w(this,"bitmapPromises",[]);w(this,"configuredWidth",0);w(this,"configuredHeight",0);w(this,"frameDisplayabilityMap",new Map);w(this,"submittedFrameTimestamps",new Set);w(this,"outputFrameTimestamps",new Set);this.configuredWidth=e||1280,this.configuredHeight=t||720}async initialize(){if(!this.isInitialized)try{if(!("VideoDecoder"in window))throw Error("WebCodecs API not supported in this browser");const e=["vp09.00.10.08","vp09.00.20.08","vp09.00.30.08","vp09.00.40.08","vp09.02.10.08","vp09.02.20.08"];let t=null;for(const i of e)try{const s={codec:i,codedWidth:this.configuredWidth,codedHeight:this.configuredHeight};if(!(await VideoDecoder.isConfigSupported(s)).supported)continue;return this.decoder=new VideoDecoder({output:this.handleDecodedFrame.bind(this),error:a=>{p.emit("VP9 decoder error: "+a.message,"error"),this.isClosed=!0}}),this.decoder.configure(s),void(this.isInitialized=!0)}catch(s){t=s;continue}const r="No VP9 codec variant supported by this browser";throw p.emit(r,"error"),t||Error(r)}catch(e){throw p.emit("Failed to initialize VP9 decoder: "+(e instanceof Error?e.message:e+""),"error"),e}}isUsable(){return!this.isClosed&&this.isInitialized&&this.decoder!==null}async decodeFrame(e,t,r,i=!0,s){if(!this.decoder)throw Error("Decoder not initialized");if(this.isClosed)throw Error("Decoder has been closed");try{const a=Math.round(100*t);this.frameDisplayabilityMap.set(a,i),this.submittedFrameTimestamps.add(a);const o=new EncodedVideoChunk({type:r?"key":"delta",timestamp:Math.round(1e3*t),duration:Math.round(1e3*(s||33)),data:e});this.decoder.decode(o)}catch(a){throw p.emit(`Failed to decode VP9 ${r?"key":"delta"} frame at ${t}ms: ${a instanceof Error?a.message:a+""}`,"error"),a}}async flush(){if(this.decoder)try{await this.decoder.flush()}catch(e){p.emit("Failed to flush VP9 decoder: "+(e instanceof Error?e.message:e+""),"error")}await Promise.all(this.bitmapPromises)}getDecodedFrames(){return this.decodedFrames}clearFrames(){this.decodedFrames=[],this.frameDisplayabilityMap.clear(),this.submittedFrameTimestamps.clear(),this.outputFrameTimestamps.clear()}isFrameDisplayable(e){return this.outputFrameTimestamps.has(Math.round(100*e))}getSubmittedTimestamps(){return Array.from(this.submittedFrameTimestamps).map(e=>e/100)}getOutputTimestamps(){return Array.from(this.outputFrameTimestamps).map(e=>e/100)}handleDecodedFrame(e){const t=e.timestamp/1e3;this.outputFrameTimestamps.add(Math.round(100*t));const r=createImageBitmap(e).then(i=>{0>t?i.close():this.decodedFrames.push({bitmap:i,timestamp:t,isDisplayable:!0})}).catch(i=>{p.emit("Failed to create bitmap from VP9 frame: "+(i instanceof Error?i.message:i+""),"error")});this.bitmapPromises.push(r),e.close()}async initializeEncoder(e){if(!this.isEncoderInitialized)try{if(!("VideoEncoder"in window))throw Error("WebCodecs VideoEncoder API not supported in this browser");const t={codec:"vp09.00.41.08",width:e.width,height:e.height,displayWidth:e.width,displayHeight:e.height,bitrate:e.bitrate||25e5,framerate:e.framerate||30};if(this.encoder=new VideoEncoder({output:r=>{const i={data:new Uint8Array(r.byteLength),timestamp:r.timestamp/1e3,isKeyFrame:r.type==="key",duration:r.duration?r.duration/1e3:33.33};r.copyTo(i.data),this.encodedFrames.push(i)},error:r=>{p.emit("VP9 encoder error: "+r.message,"error"),this.isEncoderInitialized=!1}}),!(await VideoEncoder.isConfigSupported(t)).supported)throw Error("VP9 encoding not supported by this browser");this.encoder.configure(t),this.isEncoderInitialized=!0}catch(t){throw p.emit("Failed to initialize VP9 encoder: "+(t instanceof Error?t.message:t+""),"error"),t}}isEncoderReady(){return this.isEncoderInitialized&&this.encoder!==null&&this.encoder.state==="configured"}async encodeFrame(e,t,r=!1){if(!this.encoder)throw Error("Encoder not initialized");try{this.encoder.encode(e,{keyFrame:r})}catch(i){throw p.emit("Failed to encode VP9 frame: "+(i instanceof Error?i.message:i+""),"error"),i}}async flushEncoder(){if(this.encoder&&this.isEncoderInitialized)try{await this.encoder.flush()}catch(e){p.emit("Failed to flush VP9 encoder: "+(e instanceof Error?e.message:e+""),"error")}}getEncodedFrames(){return this.encodedFrames}getCodecPrivateData(){return null}close(){if(!this.isClosed){if(this.decoder&&this.decoder.state!=="closed")try{this.decoder.close()}catch{}if(this.encoder&&this.encoder.state!=="closed"){try{this.encoder.close()}catch{}this.encoder=null}this.decodedFrames=[],this.encodedFrames=[],this.frameDisplayabilityMap.clear(),this.bitmapPromises=[],this.isInitialized=!1,this.isEncoderInitialized=!1,this.isClosed=!0}}},gi=class{constructor(e,t,r){w(this,"decoder",null);w(this,"encoder",null);w(this,"decodedFrames",[]);w(this,"encodedFrames",[]);w(this,"codecPrivate",null);w(this,"spsData",null);w(this,"ppsData",null);w(this,"firstFrameProcessed",!1);w(this,"nalLengthSize",4);w(this,"consecutiveErrors",0);w(this,"isDecoderClosed",!1);w(this,"pendingOutputCallbacks",0);w(this,"isEncoderInitialized",!1);w(this,"decodeOrderTimestamps",[]);w(this,"codedWidth");w(this,"codedHeight");this.codecPrivate=e||null,this.codedWidth=t||1920,this.codedHeight=r||1080,e&&this.extractSPSPPS(e)}extractSPSPPS(e){this.nalLengthSize=1+(3&e[4]);let t=5;if(t>=e.length)return;const r=31&e[t];t++;for(let s=0;r>s&&e.length>t&&e.length>=t+2;s++){const a=e[t]<<8|e[t+1];if(t+=2,t+a>e.length)break;s===0&&(this.spsData=e.slice(t,t+a)),t+=a}if(t>=e.length)return;const i=31&e[t];t++;for(let s=0;i>s&&e.length>t&&e.length>=t+2;s++){const a=e[t]<<8|e[t+1];if(t+=2,t+a>e.length)break;s===0&&(this.ppsData=e.slice(t,t+a)),t+=a}}async initialize(){try{const e=this.codecPrivate?this.buildCodecString(this.codecPrivate):"avc1.42001f",t=e.toLowerCase().startsWith("avc1.64"),r=!t;t&&p.emit(`H.264 High Profile CABAC detected (${e})`,"debug");const i={codec:e,codedWidth:this.codedWidth,codedHeight:this.codedHeight,...this.codecPrivate&&{description:this.codecPrivate},...r&&{optimizeForLatency:!0}};this.codecPrivate||p.emit("H.264 decoder initialized without AVCC data - may have issues with inter-frames","debug"),this.decoder=new VideoDecoder({output:s=>{this.pendingOutputCallbacks++;const a=s.timestamp/1e3;try{createImageBitmap(s).then(o=>{0>a?o.close():this.decodedFrames.push({bitmap:o,timestamp:a}),this.consecutiveErrors=0}).catch(o=>{p.emit(`Failed to create bitmap from H.264 frame at ${a}ms: ${o instanceof Error?o.message:o+""}`,"error")}).finally(()=>{this.pendingOutputCallbacks--;try{s.close()}catch{}})}catch(o){p.emit(`H.264 decoder error at ${a}ms: ${o instanceof Error?o.message:o+""}`,"error"),this.pendingOutputCallbacks--;try{s.close()}catch{}}},error:s=>{this.consecutiveErrors++,this.consecutiveErrors!==1&&s.name!=="EncodingError"||p.emit(`H.264 decoder error: ${s.message} (name: ${s.name})`,"error"),s.name==="EncodingError"?this.isDecoderClosed=!0:this.consecutiveErrors>5&&(this.isDecoderClosed=!0,p.emit(`H.264 decoder closed after ${this.consecutiveErrors} consecutive errors`,"warn"))}}),await this.decoder.configure(i)}catch(e){throw p.emit("Failed to initialize H.264 decoder: "+(e instanceof Error?e.message:e+""),"error"),e}}buildCodecString(e){if(4>e.length)return"avc1.42001f";const t=e[2],r=e[3];return`avc1.${e[1].toString(16).padStart(2,"0")}${t.toString(16).padStart(2,"0")}${r.toString(16).padStart(2,"0")}`}extractSPSPPSFromFrame(e){let t=0;for(;e.length>=t+this.nalLengthSize;){let r=0;for(let a=0;this.nalLengthSize>a;a++)r=r<<8|e[t+a];if(r>e.length-t-this.nalLengthSize||r>1e6||(t+=this.nalLengthSize,t+r>e.length))break;const i=e.slice(t,t+r),s=31&i[0];s!==7||this.spsData?s!==8||this.ppsData||(this.ppsData=i):this.spsData=i,t+=r}}prependSPSPPS(e){if(!this.spsData||!this.ppsData)return e;let t=0,r=!1,i=!1;for(;e.length>=t+this.nalLengthSize;){let o=0;for(let d=0;this.nalLengthSize>d;d++)o=o<<8|e[t+d];if(o>e.length-t-this.nalLengthSize||(t+=this.nalLengthSize,t+o>e.length))break;const n=31&e[t];n===7&&(r=!0),n===8&&(i=!0),t+=o}if(r&&i)return e;const s=new Uint8Array(4+this.spsData.length+4+this.ppsData.length+e.length);let a=0;return s[a++]=0,s[a++]=0,s[a++]=0,s[a++]=this.spsData.length,s.set(this.spsData,a),a+=this.spsData.length,s[a++]=0,s[a++]=0,s[a++]=0,s[a++]=this.ppsData.length,s.set(this.ppsData,a),a+=this.ppsData.length,s.set(e,a),s}isUsable(){return!this.isDecoderClosed&&this.decoder!==null&&3>=this.consecutiveErrors}async decodeFrame(e,t,r,i=!0,s){if(!this.decoder)throw Error("H264Decoder not initialized");if(this.isDecoderClosed)throw Error("H264Decoder is closed");if(50>=this.consecutiveErrors)try{if(1>e.length)return;this.extractSPSPPSFromFrame(e);let a=e;if(!r&&this.firstFrameProcessed&&(a=this.prependSPSPPS(e)),1>a.length)return;const o=new EncodedVideoChunk({type:r?"key":"delta",timestamp:1e3*t,duration:1e3*(s||33),data:a});for(this.decodeOrderTimestamps.push(t);this.decoder&&this.decoder.decodeQueueSize>30;)await new Promise(n=>setTimeout(n,1));if(!this.decoder)throw Error("Decoder became null");try{if(!this.decoder||this.isDecoderClosed)throw Error("Decoder is closed or uninitialized");await this.decoder.decode(o),this.consecutiveErrors=0,!this.firstFrameProcessed&&r&&(this.firstFrameProcessed=!0)}catch(n){this.consecutiveErrors++;const{errorName:d,errorMessage:l}=this.extractErrorInfo(n);this.consecutiveErrors>10?this.consecutiveErrors===11&&p.emit("H.264 decode errors continue (suppressing further messages)...","warn"):p.emit(`H.264 decode error at ${t}ms (${r?"keyframe":"delta"}): ${l} (name: ${d})`,"error"),d==="InvalidStateError"&&(this.isDecoderClosed=!0),this.consecutiveErrors>5&&(this.isDecoderClosed=!0)}}catch(a){this.consecutiveErrors++,p.emit(`Unexpected H.264 decode error at ${t}ms: ${a instanceof Error?a.message:a+""}`,"error")}}async flush(){if(this.decoder)try{let e=0;const t=100,r=10;for(;this.decoder.decodeQueueSize>0&&t>e;)await new Promise(i=>setTimeout(i,r)),e+=r;if(this.decoder)try{await this.decoder.flush(),e=0;const i=1e4,s=100;for(;this.pendingOutputCallbacks>0&&i>e;)await new Promise(a=>setTimeout(a,s)),e+=s}catch(i){const{errorName:s,errorMessage:a}=this.extractErrorInfo(i);if(s!=="InvalidStateError")throw p.emit("H.264 flush error: "+a,"warn"),i;{let o=0;const n=5e3;for(;this.pendingOutputCallbacks>0&&n>o;)await new Promise(d=>setTimeout(d,1)),o++}}}catch(e){const{errorName:t,errorMessage:r}=this.extractErrorInfo(e);t==="InvalidStateError"||t==="EncodingError"?this.isDecoderClosed=!0:p.emit("H.264 flush error: "+r,"warn")}}getDecodedFrames(){return this.decodedFrames}clearFrames(){this.decodedFrames=[],this.decodeOrderTimestamps=[]}isFrameDisplayable(){return!0}extractErrorInfo(e){const t=e instanceof Error?e:Error(e+"");return{errorName:t.name||"Unknown",errorMessage:t.message||e+""}}resetDecoder(){this.decoder=null,this.isDecoderClosed=!1,this.pendingOutputCallbacks=0,this.decodedFrames=[],this.spsData&&this.ppsData||(this.firstFrameProcessed=!1)}async initializeEncoder(e){if(!this.isEncoderInitialized)try{if(!("VideoEncoder"in window))throw Error("WebCodecs VideoEncoder API not supported in this browser");const t={codec:"avc1.640029",width:e.width,height:e.height,displayWidth:e.width,displayHeight:e.height,bitrate:e.bitrate||25e5,framerate:e.framerate||30};if(this.encoder=new VideoEncoder({output:r=>{const i={data:new Uint8Array(r.byteLength),timestamp:r.timestamp/1e3,isKeyFrame:r.type==="key",duration:r.duration?r.duration/1e3:33.33};r.copyTo(i.data),this.encodedFrames.push(i)},error:r=>{p.emit("H.264 encoder error: "+r.message,"error"),this.isEncoderInitialized=!1}}),!(await VideoEncoder.isConfigSupported(t)).supported)throw Error("H.264 encoding not supported by this browser");this.encoder.configure(t),this.isEncoderInitialized=!0}catch(t){throw p.emit("Failed to initialize H.264 encoder: "+(t instanceof Error?t.message:t+""),"error"),t}}isEncoderReady(){return this.isEncoderInitialized&&this.encoder!==null&&this.encoder.state==="configured"}async encodeFrame(e,t,r=!1){if(!this.encoder)throw Error("Encoder not initialized");try{this.encoder.encode(e,{keyFrame:r})}catch(i){throw p.emit("Failed to encode H.264 frame: "+(i instanceof Error?i.message:i+""),"error"),i}}async flushEncoder(){if(this.encoder&&this.isEncoderInitialized)try{await this.encoder.flush()}catch(e){p.emit("Failed to flush H.264 encoder: "+(e instanceof Error?e.message:e+""),"error")}}getEncodedFrames(){return this.encodedFrames}getCodecPrivateData(){return this.codecPrivate}close(){if(this.decoder&&!this.isDecoderClosed)try{this.decoder.close()}catch{}if(this.encoder&&this.encoder.state!=="closed"){try{this.encoder.close()}catch{}this.encoder=null}this.isDecoderClosed=!0,this.isEncoderInitialized=!1,this.decodedFrames=[],this.encodedFrames=[]}},vi=class{constructor(e,t,r,i){w(this,"decoder",null);w(this,"decodedFrames",[]);w(this,"codecPrivate",null);w(this,"webCodecsCodec");w(this,"consecutiveErrors",0);w(this,"isDecoderClosed",!1);w(this,"pendingOutputCallbacks",0);w(this,"codedWidth");w(this,"codedHeight");this.codecPrivate=e||null,this.webCodecsCodec=t||me("V_MPEGH/ISO/HEVC",e),this.codedWidth=r||1920,this.codedHeight=i||1080}async initialize(){try{const e={codec:this.webCodecsCodec,codedWidth:this.codedWidth,codedHeight:this.codedHeight,...this.codecPrivate&&{description:this.codecPrivate}};this.decoder=new VideoDecoder({output:t=>{this.pendingOutputCallbacks++;const r=t.timestamp/1e3;createImageBitmap(t).then(i=>{0>r?i.close():this.decodedFrames.push({bitmap:i,timestamp:r}),this.consecutiveErrors=0}).catch(i=>{p.emit(`Failed to create bitmap from H.265 frame at ${r}ms: ${i instanceof Error?i.message:i+""}`,"error")}).finally(()=>{this.pendingOutputCallbacks--;try{t.close()}catch{}})},error:t=>{this.consecutiveErrors++,this.consecutiveErrors!==1&&t.name!=="EncodingError"||p.emit(`H.265 decoder error: ${t.message} (name: ${t.name})`,"error"),(t.name==="EncodingError"||this.consecutiveErrors>5)&&(this.isDecoderClosed=!0)}}),await this.decoder.configure(e),p.emit("H.265 decoder initialized: "+this.webCodecsCodec,"debug")}catch(e){throw p.emit("Failed to initialize H.265 decoder: "+(e instanceof Error?e.message:e+""),"error"),e}}isUsable(){return!this.isDecoderClosed&&this.decoder!==null&&3>=this.consecutiveErrors}async decodeFrame(e,t,r,i=!0,s){if(!this.decoder)throw Error("H265Decoder not initialized");if(this.isDecoderClosed)throw Error("H265Decoder is closed");if(50>=this.consecutiveErrors&&e.length>=1)try{const a=new EncodedVideoChunk({type:r?"key":"delta",timestamp:1e3*t,duration:1e3*(s||33),data:e});for(;this.decoder&&this.decoder.decodeQueueSize>30;)await new Promise(o=>setTimeout(o,1));if(!this.decoder||this.isDecoderClosed)throw Error("Decoder unavailable");await this.decoder.decode(a),this.consecutiveErrors=0}catch(a){this.consecutiveErrors++;const o=a instanceof Error?a:Error(a+"");this.consecutiveErrors>10||p.emit(`H.265 decode error at ${t}ms (${r?"keyframe":"delta"}): ${o.message}`,"error"),o.name==="InvalidStateError"&&(this.isDecoderClosed=!0),this.consecutiveErrors>5&&(this.isDecoderClosed=!0)}}async flush(){if(this.decoder)try{let e=0;for(;this.decoder.decodeQueueSize>0&&100>e;)await new Promise(t=>setTimeout(t,10)),e+=10;if(this.decoder)try{for(await this.decoder.flush(),e=0;this.pendingOutputCallbacks>0&&1e4>e;)await new Promise(t=>setTimeout(t,100)),e+=100}catch(t){const r=t instanceof Error?t:Error(t+"");r.name!=="InvalidStateError"&&p.emit("H.265 flush error: "+r.message,"warn")}}catch(e){const t=e instanceof Error?e:Error(e+"");t.name==="InvalidStateError"||t.name==="EncodingError"?this.isDecoderClosed=!0:p.emit("H.265 flush error: "+t.message,"warn")}}getDecodedFrames(){return this.decodedFrames}clearFrames(){this.decodedFrames=[]}isFrameDisplayable(){return!0}async initializeEncoder(e){throw Error("H.265 encoding is not supported. Use H.264 encoder instead.")}isEncoderReady(){return!1}async encodeFrame(e,t,r){throw Error("H.265 encoding is not supported.")}async flushEncoder(){throw Error("H.265 encoding is not supported.")}getEncodedFrames(){return[]}clearEncodedFrames(){}getCodecPrivateData(){return null}close(){if(this.decoder&&!this.isDecoderClosed)try{this.decoder.close()}catch{}this.decoder=null,this.isDecoderClosed=!0}},je=class{constructor(e){w(this,"frameDecoder",null);w(this,"batchDecoder",null);w(this,"config");w(this,"decodeQueue",Promise.resolve());this.config=e}getMatroskaId(e){switch(this.config.codecType){case"vp8":return"vp8";case"vp9":return"vp9";case"h264High":case"h264Main":return"avc1.42001e";case"h265":return"hev1.1.2.L93.B0"}return e}createMuxerDecoder(){switch(this.config.codecType){case"vp8":return new fi(this.config.width,this.config.height);case"vp9":return new pi(this.config.width,this.config.height);case"h264High":case"h264Main":return new gi(this.config.codecPrivate,this.config.width,this.config.height);case"h265":return new vi(this.config.codecPrivate,this.config.webCodecsCodec,this.config.width,this.config.height);default:throw Error(`Unsupported codec for batch decoding: ${this.config.matroskaId} (type: ${this.config.codecType})`)}}async initializeFrameDecoder(){if(this.frameDecoder)return;const e=this.config.webCodecsCodec||this.getMatroskaId(this.config.matroskaId);this.frameDecoder=new ui({codec:e,width:this.config.width,height:this.config.height,description:this.config.codecPrivate,requiresKeyframeAfterConfigure:this.config.requiresKeyframeAfterConfigure??!1,codecType:this.config.codecType}),await this.frameDecoder.initialize()}async decodeFrame(e,t,r){return this.frameDecoder||await this.initializeFrameDecoder(),this.frameDecoder.decodeFrame(e,t,r)}async decodeVideoFrames(e){if(e.length===0)return[];const t=this.decodeQueue;let r;this.decodeQueue=new Promise(i=>{r=i});try{return await t,await this.performDecode(e)}finally{r()}}async performDecode(e){try{let t=1/0;for(const n of e)t>n.timestamp&&(t=n.timestamp);const r=0>t?Math.abs(t):0;if(!this.batchDecoder||!this.batchDecoder.isUsable()){if(this.batchDecoder)try{this.batchDecoder.close()}catch{}this.batchDecoder=this.createMuxerDecoder(),await this.batchDecoder.initialize()}const i=this.batchDecoder,s=[];let a=0;for(let n=0;e.length>n;n++)if(e[n].isKeyFrame){a=n;break}for(let n=a;e.length>n;n++){const d=e[n];try{if(!d.data||d.data.byteLength===0)continue;const l=d.timestamp+r;await i.decodeFrame(d.data,l,d.isKeyFrame,d.isDisplayable!==!1)}catch{}}try{await i.flush()}catch(n){p.emit("Failed to flush decoder: "+(n instanceof Error?n.message:n+""),"error")}const o=i.getDecodedFrames();i.clearFrames();for(const n of o){if(n.isDisplayable===!1){n.bitmap.close();continue}const d=e.find(l=>1>Math.abs(l.timestamp+r-n.timestamp));s.push({bitmap:n.bitmap,timestamp:(d==null?void 0:d.timestamp)??n.timestamp,trackNumber:(d==null?void 0:d.trackNumber)??0,isKeyFrame:d==null?void 0:d.isKeyFrame,originalFrameIndex:d==null?void 0:d.originalFrameIndex})}return s.sort((n,d)=>n.timestamp-d.timestamp),s}catch(t){throw p.emit("Batch decoding failed: "+(t instanceof Error?t.message:t+""),"error"),t}}isFrameDisplayable(e){return!this.batchDecoder||!this.batchDecoder.isFrameDisplayable||this.batchDecoder.isFrameDisplayable(e)}closeBatchDecoder(){if(this.batchDecoder)try{this.batchDecoder.close()}catch{}this.batchDecoder=null}async close(){if(this.frameDecoder)try{this.frameDecoder.close()}catch{}if(this.frameDecoder=null,this.batchDecoder)try{this.batchDecoder.close()}catch{}this.batchDecoder=null}},ht=class{constructor(e){w(this,"config");w(this,"decoder",null);w(this,"currentIndex",0);w(this,"lastKeyframePosition",0);w(this,"frameCache",new Map);w(this,"allFrames",[]);w(this,"keyframePositions",[]);w(this,"decodePromises",new Map);w(this,"isInitialized",!1);this.config=e}async initialize(){if(this.isInitialized)return;p.emit("FrameDecoderManager: Initializing decoder and loading frame index","debug"),this.allFrames=await this.config.demuxer.getVideoFrames({maxFrames:1e5,startTimestamp:0}),this.keyframePositions=this.allFrames.filter(i=>i.isKeyFrame).map(i=>i.timestamp).sort((i,s)=>i-s),p.emit(`FrameDecoderManager: Loaded ${this.allFrames.length} frames, ${this.keyframePositions.length} keyframes`,"debug");const e=me(this.config.videoCodec,this.config.videoCodecPrivate);this.decoder=new VideoDecoder({output:i=>this.handleDecodedFrame(i),error:i=>this.handleDecoderError(i)});const t={codec:e,codedWidth:this.config.width,codedHeight:this.config.height,optimizeForLatency:!0};this.config.videoCodecPrivate&&(t.description=this.config.videoCodecPrivate),this.decoder.configure(t);const r=this.keyframePositions[0]||0;this.currentIndex=this.allFrames.findIndex(i=>i.timestamp===r),this.currentIndex===-1&&(this.currentIndex=0),this.lastKeyframePosition=r,this.isInitialized=!0,p.emit("FrameDecoderManager: Initialization complete","debug")}async seekToTimestamp(e){if(!this.isInitialized||!this.decoder)throw Error("FrameDecoderManager not initialized");const t=this.getCurrentTimestamp();if(t>e)await this.seekFromBeginning(e);else if(e>t)await this.seekForward(e);else for(let r=0;this.allFrames.length>r;r++)if(this.allFrames[r].timestamp>=e){this.currentIndex=r;break}}getCurrentFrame(){const e=this.getCurrentTimestamp();return this.frameCache.get(e)||null}getCurrentRawFrame(){return 0>this.currentIndex||this.currentIndex>=this.allFrames.length?null:this.allFrames[this.currentIndex]}async moveNext(){if(!this.isInitialized||!this.decoder)throw Error("FrameDecoderManager not initialized");if(0>this.currentIndex||this.currentIndex>=this.allFrames.length-1)return!1;this.currentIndex++;const e=this.allFrames[this.currentIndex];return e.isKeyFrame&&e.timestamp!==this.lastKeyframePosition&&(this.clearCache(),this.lastKeyframePosition=e.timestamp),!0}getCurrentTimestamp(){return 0>this.currentIndex||this.currentIndex>=this.allFrames.length?0:this.allFrames[this.currentIndex].timestamp}getVideoSourceName(){return this.config.videoSourceName}getVideoSourceSize(){return this.config.videoSourceSize}isForVideoSource(e,t){return this.config.videoSourceName===e&&this.config.videoSourceSize===t}getKeyframeTimestampBefore(e){if(this.keyframePositions.length===0)return 0;let t=this.keyframePositions[0];for(const r of this.keyframePositions){if(r>e)break;t=r}return t}async close(){this.clearCache(),this.decoder&&this.decoder.state!=="closed"&&this.decoder.close(),this.decoder=null,this.allFrames=[],this.keyframePositions=[],this.currentIndex=0,this.isInitialized=!1,p.emit("FrameDecoderManager: Closed","debug")}async seekFromBeginning(e){const t=this.findPriorKeyframeIndex(e),r=this.keyframePositions[t];this.decoder.reset(),this.clearCache(),this.lastKeyframePosition=r,this.currentIndex=0;const i={codec:me(this.config.videoCodec,this.config.videoCodecPrivate),codedWidth:this.config.width,codedHeight:this.config.height,optimizeForLatency:!0};this.config.videoCodecPrivate&&(i.description=this.config.videoCodecPrivate),this.decoder.configure(i);const s=this.allFrames.findIndex(a=>a.timestamp===r&&a.isKeyFrame);this.currentIndex=s!==-1?s:0,e>r&&await this.seekForward(e)}async seekForward(e){if(p.emit(`FrameDecoderManager: Forward seek from ${this.getCurrentTimestamp().toFixed(2)}ms to ${e.toFixed(2)}ms`,"debug"),this.keyframePositions.includes(e)){const r=this.allFrames.findIndex(i=>i.isKeyFrame&&i.timestamp===e);if(r!==-1)return this.currentIndex=r,void(this.lastKeyframePosition=e)}const t=this.allFrames.findIndex(r=>r.timestamp>=e);this.currentIndex=t!==-1?t:this.allFrames.length-1}async decodeFrame(e){return new Promise((t,r)=>{this.decodePromises.set(Math.round(e.timestamp),{resolve:s=>{this.frameCache.set(e.timestamp,s),t()},reject:r});const i=new EncodedVideoChunk({type:e.isKeyFrame?"key":"delta",timestamp:1e3*e.timestamp,data:e.data});this.decoder.decode(i)})}handleDecodedFrame(e){const t=Math.round(e.timestamp/1e3);createImageBitmap(e).then(r=>{const i=this.decodePromises.get(t);i&&(i.resolve(r),this.decodePromises.delete(t)),e.close()}).catch(r=>{p.emit(`FrameDecoderManager: Failed to create bitmap for frame at ${t}ms`,"error");const i=this.decodePromises.get(t);i&&(i.reject(r),this.decodePromises.delete(t)),e.close()})}handleDecoderError(e){p.emit("FrameDecoderManager: Decoder error: "+e.message,"error");for(const t of this.decodePromises.values())t.reject(e);this.decodePromises.clear()}findPriorKeyframeIndex(e){let t=0;for(let r=0;this.keyframePositions.length>r&&e>=this.keyframePositions[r];r++)t=r;return t}clearCache(){for(const e of this.frameCache.values())try{e.close()}catch{}this.frameCache.clear()}},wi=class{constructor(e,t,r){w(this,"encodedDecoderConfig",null);w(this,"sourceCodecPrivate",null);w(this,"firstKeyFrameData",null);this.sourceCodecPrivate=e}setEncoderDecoderConfig(e){this.encodedDecoderConfig=e instanceof ArrayBuffer||e instanceof SharedArrayBuffer?new Uint8Array(e):new Uint8Array(e.buffer,e.byteOffset,e.byteLength)}setFirstKeyFrame(e){this.firstKeyFrameData||(this.firstKeyFrameData=new Uint8Array(e))}buildAvcCBox(){const e=this.encodedDecoderConfig&&this.encodedDecoderConfig.length>0;if(e)return new Uint8Array(this.encodedDecoderConfig);const t=this.sourceCodecPrivate&&this.sourceCodecPrivate.length>0;if(t)return new Uint8Array(this.sourceCodecPrivate);if(t)return new Uint8Array(this.sourceCodecPrivate);if(e)return new Uint8Array(this.encodedDecoderConfig);if(!this.firstKeyFrameData)return null;const r=(a=>{const o=[];let n=!1,d=0;if(a.length>=4){const c=a[0]<<24|a[1]<<16|a[2]<<8|a[3];c>0&&a.length>c&&(n=!0)}if(n){for(;a.length>d+4;){const c=a[d]<<24|a[d+1]<<16|a[d+2]<<8|a[d+3];if(d+=4,c===0||d+c>a.length)break;const h=a.slice(d,d+c);o.push({data:h,type:31&h[0]}),d+=c}if(o.length>0)return o}let l=0;for(;a.length>l;){let c=0;if(l+3>a.length||a[l]!==0||a[l+1]!==0||a[l+2]!==1?l+4>a.length||a[l]!==0||a[l+1]!==0||a[l+2]!==0||a[l+3]!==1||(c=4):c=3,c===0){l++;continue}let h=l+c;for(;a.length>h+2&&!(a[h]===0&&a[h+1]===0&&a[h+2]===1||a.length>h+3&&a[h]===0&&a[h+1]===0&&a[h+2]===0&&a[h+3]===1);)h++;if(h===l+c){l=h;continue}const m=a.slice(l+c,h);o.push({data:m,type:31&m[0]}),l=h}return o})(this.firstKeyFrameData),i=r.filter(a=>a.type===7),s=r.filter(a=>a.type===8);return i.length===0&&this.sourceCodecPrivate&&this.sourceCodecPrivate.length>4&&this.extractSPSPPSFromSource(i,s),i.length===0&&this.constructMinimalSPSPPS(i,s),i.length===0?(p.emit("Cannot build H.264 codec configuration: missing required parameters","error"),null):this.assembleAvcCBox(i,s)}extractSPSPPSFromSource(e,t){if(this.sourceCodecPrivate&&this.sourceCodecPrivate.length>=7)try{const r=31&this.sourceCodecPrivate[5];let i=6;if(r>0)for(let s=0;r>s&&this.sourceCodecPrivate.length>=i+2;s++){const a=this.sourceCodecPrivate[i]<<8|this.sourceCodecPrivate[i+1];i+=2,i+a>this.sourceCodecPrivate.length||(e.push({data:new Uint8Array(this.sourceCodecPrivate.slice(i,i+a)),type:7}),i+=a)}if(this.sourceCodecPrivate.length>i){const s=this.sourceCodecPrivate[i];i++;for(let a=0;s>a&&this.sourceCodecPrivate.length>=i+2;a++){const o=this.sourceCodecPrivate[i]<<8|this.sourceCodecPrivate[i+1];i+=2,i+o>this.sourceCodecPrivate.length||(t.push({data:new Uint8Array(this.sourceCodecPrivate.slice(i,i+o)),type:8}),i+=o)}}}catch(r){const i=Ee(r);p.emit("Failed to extract codec parameters: "+i,"warn")}}constructMinimalSPSPPS(e,t){p.emit("Constructing minimal H.264 codec parameters","warn");const r=new Uint8Array([103,100,0,40,255,225,0,0,119,248,15]),i=new Uint8Array([104,239,60,128]);e.push({data:r.slice(1),type:7}),t.push({data:i.slice(1),type:8})}assembleAvcCBox(e,t){const r=[];r.push(new Uint8Array([1]));const i=e[0].data;r.push(new Uint8Array([i.length>1?i[1]:127&i[0]])),r.push(new Uint8Array([i.length>2?i[2]:0])),r.push(new Uint8Array([i.length>3?i[3]:40])),r.push(new Uint8Array([3])),r.push(new Uint8Array([224|e.length]));for(const n of e)r.push(new Uint8Array([n.data.length>>8&255,255&n.data.length])),r.push(n.data);r.push(new Uint8Array([t.length]));for(const n of t)r.push(new Uint8Array([n.data.length>>8&255,255&n.data.length])),r.push(n.data);const s=r.reduce((n,d)=>n+d.length,0),a=new Uint8Array(s);let o=0;for(const n of r)a.set(n,o),o+=n.length;return a}},bi=class{constructor(e){w(this,"encoder",null);w(this,"config");w(this,"encodedFrames",[]);w(this,"currentFrameDuration",0);w(this,"h264Helper",null);w(this,"hasLoggedScaling",!1);w(this,"scalingCanvas",null);w(this,"scalingCtx",null);this.config=e,e.codec.toLowerCase().startsWith("avc1")&&(this.h264Helper=new wi(e.sourceCodecPrivate||null,e.width,e.height))}async initialize(){if(this.encoder)return;const e=this.config.codec.toLowerCase().startsWith("avc1"),t=this.config.quality||"quality",r=this.config.bitrate||5e6,i=e?[...new Set([this.config.codec.toLowerCase(),...$t])]:[this.config.codec];let s,a=null,o=null;const n=[{label:"strict",hardwareAcceleration:"prefer-hardware",includeLatencyMode:!0,includeBitrateMode:!0},{label:"no-hw-pref",hardwareAcceleration:"no-preference",includeLatencyMode:!0,includeBitrateMode:!0},{label:"no-hw-pref+default-bitrate-mode",hardwareAcceleration:"no-preference",includeLatencyMode:!0,includeBitrateMode:!1},{label:"no-hw-pref+default-latency+default-bitrate-mode",hardwareAcceleration:"no-preference",includeLatencyMode:!1,includeBitrateMode:!1}],d=async(l,c)=>{const h={codec:l,width:this.config.width,height:this.config.height,framerate:this.config.frameRate||30,bitrate:r,hardwareAcceleration:c.hardwareAcceleration,...c.includeLatencyMode&&{latencyMode:t},...c.includeBitrateMode&&{bitrateMode:"variable"},...e&&{avc:{format:"avc"}}};try{const m=await VideoEncoder.isConfigSupported(h);if(m.supported)return{config:h,supported:m.config};p.emit(`Encoder rejected ${l} (${c.label}) at ${this.config.width}x${this.config.height}@${this.config.frameRate||30}fps`,"debug")}catch(m){p.emit(`Encoder threw on ${l} (${c.label}): `+(m instanceof Error?m.message:m+""),"debug")}return null};e:{const l=i[0];for(const c of n){const h=await d(l,c);if(h){a=l,s=h.supported,o=h.config,c.label!=="strict"&&p.emit(`Encoder accepted ${l} via pass=${c.label} (requested ${this.config.codec})`,"debug");break e}}for(const c of n)for(let h=1;i.length>h;h++){const m=i[h],f=await d(m,c);if(f){a=m,s=f.supported,o=f.config,p.emit(`Encoder accepted ${m} via pass=${c.label} (requested ${this.config.codec})`,"debug");break e}}}if(!a||!o)throw p.emit(`No H.264/codec variant accepted for ${this.config.width}x${this.config.height}@${this.config.frameRate||30}fps bitrate=${r}. Tried: `+i.join(", "),"debug"),Error(`Codec ${this.config.codec} is not supported by this browser`);this.config.codec=a,p.emit(`FrameEncoder config: codec=${a}, bitrate=${r} bps (${(r/1e6).toFixed(1)} Mbps), quality=${t}, size=${this.config.width}x${this.config.height}`,"debug"),p.emit(`WebCodecs support check: requested bitrate=${r}, supported config: ${JSON.stringify(s||{})}`,"debug"),this.encoder=new VideoEncoder({output:this.handleEncodedFrame.bind(this),error(l){p.emit("VideoEncoder error: "+l.message,"error")}}),this.encoder.configure(o)}async encodeFrame(e,t,r,i=!1){for(this.encoder||await this.initialize();this.encoder.state!=="configured";)await new Promise(o=>setTimeout(o,10));for(this.encodedFrames=[],this.currentFrameDuration=r;this.encoder.encodeQueueSize>5;)await new Promise(o=>setTimeout(o,10));let s=e;if(e.width!==this.config.width||e.height!==this.config.height){if(this.hasLoggedScaling||(p.emit(`Encoder scaling: ${e.width}x${e.height} → ${this.config.width}x${this.config.height}`,"debug"),this.hasLoggedScaling=!0),!this.scalingCanvas&&(this.scalingCanvas=new OffscreenCanvas(this.config.width,this.config.height),this.scalingCtx=this.scalingCanvas.getContext("2d",{willReadFrequently:!0}),!this.scalingCtx))throw Error(`Failed to get canvas context for scaling ${e.width}x${e.height} → ${this.config.width}x${this.config.height}`);this.scalingCtx&&this.scalingCanvas&&(this.scalingCtx.clearRect(0,0,this.config.width,this.config.height),this.scalingCtx.drawImage(e,0,0,this.config.width,this.config.height),s=await createImageBitmap(this.scalingCanvas))}const a=new VideoFrame(s,{timestamp:t,duration:r,displayWidth:this.config.width,displayHeight:this.config.height});return this.encoder.encode(a,{keyFrame:i}),a.close(),s!==e&&s.close(),new Promise((o,n)=>{const d=setTimeout(()=>{p.emit(`Frame encoding timeout at ${t}ms (keyframe=${i})`,"error"),n(Error("Frame encoding timeout for timestamp "+t))},3e4),l=()=>{this.encodedFrames.length>0?(clearTimeout(d),o(this.encodedFrames[0])):setTimeout(l,1)};setTimeout(l,1)})}handleEncodedFrame(e,t){var i;const r=new Uint8Array(e.byteLength);e.copyTo(r),this.h264Helper&&((i=t==null?void 0:t.decoderConfig)!=null&&i.description)&&this.h264Helper.setEncoderDecoderConfig(t.decoderConfig.description),this.h264Helper&&e.type==="key"&&this.h264Helper.setFirstKeyFrame(r),this.encodedFrames.push({data:r,timestamp:e.timestamp,isKeyFrame:e.type==="key",duration:this.currentFrameDuration})}async close(){this.encoder&&(await this.encoder.flush(),this.encoder.close(),this.encoder=null)}async resetForCleanGop(){this.encoder&&this.encoder.state==="configured"&&(await this.encoder.flush(),this.encoder.reset(),this.encoder=null,await this.initialize())}buildAvcCBox(){return this.h264Helper?this.h264Helper.buildAvcCBox():null}},yi={diamond:[[.5,0],[1,.5],[.5,1],[0,.5]],triangle:[[.5,0],[1,1],[0,1]],star:[[.5,0],[.61,.35],[.98,.35],[.68,.57],[.79,.91],[.5,.7],[.21,.91],[.32,.57],[.02,.35],[.39,.35]],hexagon:[[.25,0],[.75,0],[1,.5],[.75,1],[.25,1],[0,.5]],pentagon:[[.5,0],[1,.38],[.82,1],[.18,1],[0,.38]],cross:[[.33,0],[.66,0],[.66,.33],[1,.33],[1,.66],[.66,.66],[.66,1],[.33,1],[.33,.66],[0,.66],[0,.33],[.33,.33]],arrow:[[0,.25],[.55,.25],[.55,0],[1,.5],[.55,1],[.55,.75],[0,.75]]},Ae={opacity:.5,paddingRight:8,paddingBottom:3,heightFraction:.055},He=null,mt=!1,Ne="Created with an unlicensed version of Videolab",De=null,ut=0,ft=0,ve=null,Ve=class{constructor(){w(this,"hadOverlaysOnPreviousFrame",!1)}getCompositionState(e){const t=!this.hadOverlaysOnPreviousFrame&&e,r=this.hadOverlaysOnPreviousFrame&&!e;return this.hadOverlaysOnPreviousFrame=e,{hadOverlaysOnPreviousFrame:this.hadOverlaysOnPreviousFrame,isEnteringComposite:t,isLeavingComposite:r}}convertToCompositedImages(e){return e.map(t=>({...t,widthPx:Math.round(t.overlayWidth??t.width),heightPx:Math.round(t.overlayHeight??t.height),xPx:Math.round(t.x??0),yPx:Math.round(t.y??0)}))}shouldForceKeyframe(e,t,r,i=!1){return e||t||r||i}reset(){this.hadOverlaysOnPreviousFrame=!1}},pt=class{constructor(e){w(this,"config");w(this,"decodedBitmapCache",new Map);this.config=e}async processFrames(e){var s;const t=[],r=new Map,i=this.buildGOPWindows(e);p.emit(`Built ${i.length} GOP windows`,"debug");for(let a=0;i.length>a;a++){if((s=this.config.abortSignal)!=null&&s.aborted)throw new DOMException("Export cancelled","AbortError");const o=i[a];try{const n=await this.config.decoderService.decodeVideoFrames(o);for(const l of n)this.decodedBitmapCache.set(l.timestamp,l.bitmap);this.config.h264Handler.setBitmapCache(this.decodedBitmapCache);const d=[...o].sort((l,c)=>l.timestamp-c.timestamp);for(let l=0;d.length>l;l++){const c=d[l],h=c.timestamp-this.config.timestampOffset,m=c.trackNumber||1,f=r.get(m)??-1/0;if(0>h||!Jt(c))continue;const u=h>=0&&f===-1/0||f!==-1/0&&h-f>=2e3||l===d.length-1&&a===i.length-1;u&&h>=0&&r.set(m,h);const v=await this.config.processFrameFn(c,u);if(t.push({data:v.data,timestamp:h,isKeyFrame:u,duration:v.duration,compositionOffset:0,trackNumber:c.trackNumber}),this.config.progressCallback){const E=Math.floor(t.length/e.length*100),F=Math.floor((t.length-1)/e.length*100);if(Math.floor(E/10)!==Math.floor(F/10)){const b=Date.now(),S=b-this.config.processingStartTimeMs;this.config.progressCallback({percentage:E,frameProcessed:t.length,totalFrames:e.length,elapsedTimeMs:S,estimatedTimeRemainingMs:Math.round((e.length-t.length)*(t.length>0?S/t.length:0)),startTimeMs:this.config.processingStartTimeMs,currentTimeMs:b})}}}this.clearBitmapCache(),this.config.h264Handler.clearBitmapCache()}catch(n){throw this.clearBitmapCache(),this.config.h264Handler.clearBitmapCache(),n}}return t}buildGOPWindows(e){const t=[];let r=[];for(const i of e)i.isKeyFrame&&r.length>0&&(t.push(r),r=[]),r.push(i);return r.length>0&&t.push(r),t}clearBitmapCache(){for(const e of this.decodedBitmapCache.values())try{e.close()}catch{}this.decodedBitmapCache.clear()}close(){this.clearBitmapCache(),this.config.h264Handler.clearBitmapCache()}},gt=class{constructor(e){w(this,"config");w(this,"decodedBitmapCache",new Map);this.config=e}async processFrames(e){return this.config.isReversed?this.processFramesReversed(e):this.processFramesForward(e)}async processFramesForward(e){var n;const t=[],r=new Map,i=this.splitIntoKeyframeChunks(e,1e3);p.emit(`[H265Processor] Processing ${e.length} frames in ${i.length} chunk(s)`,"debug");const s=[...e].sort((d,l)=>d.timestamp-l.timestamp);for(let d=0;s.length-1>d;d++){const l=s[d+1].timestamp-s[d].timestamp;l>0&&(s[d]={...s[d],duration:l})}s.length>1&&(s[s.length-1]={...s[s.length-1],duration:s[s.length-2].duration});const a=new Map;for(const d of s)d.duration&&a.set(d.timestamp,d.duration);let o=0;for(let d=0;i.length>d;d++){if((n=this.config.abortSignal)!=null&&n.aborted)throw new DOMException("Export cancelled","AbortError");const l=i[d],c=await this.config.decoderService.decodeVideoFrames(l);this.config.decoderService.closeBatchDecoder(),p.emit(`[H265Processor] Chunk ${d+1}/${i.length}: decoded ${c.length} of ${l.length} frames`,"debug");const h=[...l].sort((m,f)=>m.timestamp-f.timestamp);this.clearBitmapCache();for(let m=0;Math.min(c.length,h.length)>m;m++)this.decodedBitmapCache.set(h[m].timestamp,c[m].bitmap);this.config.h265Handler.setBitmapCache(this.decodedBitmapCache);for(let m=0;h.length>m;m++){const f=a.get(h[m].timestamp);f&&(h[m]={...h[m],duration:f})}for(let m=0;h.length>m;m++){const f=h[m],u=f.timestamp-this.config.timestampOffset;if(0>u||!dt(f))continue;const v=f.trackNumber||1,E=r.get(v)??-1/0,F=E===-1/0||E!==-1/0&&u-E>=2e3||d===i.length-1&&m===h.length-1;F&&u>=0&&r.set(v,u);const b=await this.config.processFrameFn(f,F);if(t.push({data:b.data,timestamp:u,isKeyFrame:F,duration:b.duration,compositionOffset:0,trackNumber:f.trackNumber}),o++,this.config.progressCallback){const S=Math.floor(o/e.length*100),y=Math.floor((o-1)/e.length*100);if(Math.floor(S/10)!==Math.floor(y/10)){const g=Date.now(),x=g-this.config.processingStartTimeMs;this.config.progressCallback({percentage:S,frameProcessed:o,totalFrames:e.length,elapsedTimeMs:x,estimatedTimeRemainingMs:Math.round((e.length-o)*(o>0?x/o:0)),startTimeMs:this.config.processingStartTimeMs,currentTimeMs:g})}}}this.clearBitmapCache(),this.config.h265Handler.clearBitmapCache()}return t}async processFramesReversed(e){var d,l;const t=this.splitIntoKeyframeChunks(e,1e3);p.emit(`[H265Processor] Reverse processing ${e.length} frames in ${t.length} chunk(s)`,"debug");const r=[...e].sort((c,h)=>c.timestamp-h.timestamp);for(let c=0;r.length-1>c;c++){const h=r[c+1].timestamp-r[c].timestamp;h>0&&(r[c]={...r[c],duration:h})}r.length>1&&(r[r.length-1]={...r[r.length-1],duration:r[r.length-2].duration});const i=new Map;for(const c of r)c.duration&&i.set(c.timestamp,c.duration);const s=[];let a=0;for(let c=0;t.length>c;c++){if((d=this.config.abortSignal)!=null&&d.aborted)throw new DOMException("Export cancelled","AbortError");const h=t[c],m=await this.config.decoderService.decodeVideoFrames(h);this.config.decoderService.closeBatchDecoder(),p.emit(`[H265Processor] Reverse chunk ${c+1}/${t.length}: decoded ${m.length} of ${h.length} frames`,"debug");const f=[...h].sort((S,y)=>S.timestamp-y.timestamp),u=[];for(let S=0;Math.min(m.length,f.length)>S;S++){const y=f[S];if(!dt(y)){m[S].bitmap.close();continue}const g=i.get(y.timestamp)??y.duration??33;u.push({bitmap:m[S].bitmap,duration:g})}for(let S=f.length;m.length>S;S++)m[S].bitmap.close();const v=[...u].reverse(),E=[];let F=0,b=-1/0;for(let S=0;v.length>S;S++){if((l=this.config.abortSignal)!=null&&l.aborted){for(let $=S;v.length>$;$++)v[$].bitmap.close();throw new DOMException("Export cancelled","AbortError")}const{bitmap:y,duration:g}=v[S],x=S===0||F-b>=2e3;x&&(b=F);const k=await this.config.encoder.encodeFrame(y,F,g,x);if(y.close(),E.push({data:k.data,timestamp:F,isKeyFrame:x,duration:k.duration,compositionOffset:0,trackNumber:1}),F+=g,a++,this.config.progressCallback){const $=Math.floor(a/e.length*100),M=Math.floor((a-1)/e.length*100);if(Math.floor($/10)!==Math.floor(M/10)){const C=Date.now(),P=C-this.config.processingStartTimeMs;this.config.progressCallback({percentage:$,frameProcessed:a,totalFrames:e.length,elapsedTimeMs:P,estimatedTimeRemainingMs:Math.round((e.length-a)*(a>0?P/a:0)),startTimeMs:this.config.processingStartTimeMs,currentTimeMs:C})}}}s.push(E)}s.reverse();const o=[];let n=0;for(const c of s){for(const h of c)o.push({...h,timestamp:n+h.timestamp});if(c.length>0){const h=c[c.length-1];n+=h.timestamp+h.duration}}return p.emit(`[H265Processor] Reverse complete: ${o.length} frames encoded`,"debug"),o}splitIntoKeyframeChunks(e,t){if(t>=e.length)return[e];const r=[];for(let a=0;e.length>a;a++)e[a].isKeyFrame&&r.push(a);if(1>=r.length)return[e];const i=[];let s=0;for(let a=1;r.length>a;a++)t>r[a]-s||(i.push(e.slice(s,r[a])),s=r[a]);return e.length>s&&i.push(e.slice(s)),i}clearBitmapCache(){for(const e of this.decodedBitmapCache.values())try{e.close()}catch{}this.decodedBitmapCache.clear()}close(){this.clearBitmapCache(),this.config.h265Handler.clearBitmapCache()}},vt=class{constructor(e){w(this,"config");w(this,"decodedBitmapCache",new Map);this.config=e}async processFrames(e){var s;const t=[],r=new Map,i=this.buildGOPWindows(e);for(let a=0;i.length>a;a++){if((s=this.config.abortSignal)!=null&&s.aborted)throw new DOMException("Export cancelled","AbortError");const o=i[a],n=new Set;for(const l of o)this.config.getOverlappingImages(l.timestamp).length>0&&n.add(l.timestamp),r.get(l.trackNumber||1);const d=await this.config.decoderService.decodeVideoFrames(o);for(const l of d)this.decodedBitmapCache.set(l.timestamp,l.bitmap);this.config.vp8vp9Handler.setBitmapCache(this.decodedBitmapCache);for(const l of o){const c=l.timestamp-this.config.timestampOffset;if(0>c&&l.isKeyFrame)continue;const h=l.trackNumber||1,m=r.get(h)??-1/0,f=c>=0&&m===-1/0||m!==-1/0&&c-m>=2e3;f&&c>=0&&r.set(h,c);const u=await this.config.processFrameFn(l,f);if(t.push({...u,timestamp:c,isKeyFrame:f,compositionOffset:0,trackNumber:l.trackNumber}),this.config.progressCallback){const v=Math.floor(t.length/e.length*100),E=Math.floor((t.length-1)/e.length*100);if(Math.floor(v/10)!==Math.floor(E/10)){const F=Date.now(),b=F-this.config.processingStartTimeMs;this.config.progressCallback({percentage:v,frameProcessed:t.length,totalFrames:e.length,elapsedTimeMs:b,estimatedTimeRemainingMs:Math.round((e.length-t.length)*(t.length>0?b/t.length:0)),startTimeMs:this.config.processingStartTimeMs,currentTimeMs:F})}}}this.clearBitmapCache(),this.config.vp8vp9Handler.clearBitmapCache()}return t}buildGOPWindows(e){const t=[];let r=[];for(const i of e)i.isKeyFrame&&r.length>0&&(t.push(r),r=[]),r.push(i);return r.length>0&&t.push(r),t}clearBitmapCache(){for(const e of this.decodedBitmapCache.values())e.close();this.decodedBitmapCache.clear()}close(){this.clearBitmapCache(),this.config.vp8vp9Handler.clearBitmapCache()}},wt=class{constructor(e){w(this,"tiledImages");w(this,"bitmapCache",new Map);w(this,"compositionService");this.tiledImages=e,this.compositionService=new Ve}detectBoundary(e,t){let r=!1;if(!t&&this.tiledImages.length>0)for(const i of this.tiledImages){const s=i.startTimeMs+i.durationMs;if(e.timestamp>=s&&s+33.33>e.timestamp){r=!0;break}}return{isEnteringComposite:!1,isLeavingComposite:r}}hasCachedBitmap(e){return Array.from(this.bitmapCache.keys()).some(t=>1>Math.abs(t-e))}getCachedBitmap(e){for(const[t,r]of this.bitmapCache.entries())if(1>Math.abs(t-e))return this.bitmapCache.delete(t),r}setBitmapCache(e){this.bitmapCache=e}clearBitmapCache(){this.bitmapCache.clear()}shouldSkipNonDisplayableFrame(e,t,r){return!1}shouldPassthroughFrame(e,t,r,i){return{shouldPassthrough:!1,reason:"H.264 always re-encodes all GOPs"}}shouldForceKeyframe(e,t,r,i){return this.compositionService.shouldForceKeyframe(e,t,r,i)}getPassthroughMode(){return!1}clearPassthroughMode(){}resetForNewBatch(){this.clearBitmapCache()}reset(){this.resetForNewBatch()}close(){this.clearBitmapCache()}},bt=class{constructor(e){w(this,"tiledImages");w(this,"bitmapCache",new Map);w(this,"compositionService");this.tiledImages=e,this.compositionService=new Ve}detectBoundary(e,t){let r=!1;if(!t&&this.tiledImages.length>0)for(const i of this.tiledImages){const s=i.startTimeMs+i.durationMs;if(e.timestamp>=s&&s+33.33>e.timestamp){r=!0;break}}return{isEnteringComposite:!1,isLeavingComposite:r}}hasCachedBitmap(e){return Array.from(this.bitmapCache.keys()).some(t=>1>Math.abs(t-e))}getCachedBitmap(e){for(const[t,r]of this.bitmapCache.entries())if(1>Math.abs(t-e))return this.bitmapCache.delete(t),r}setBitmapCache(e){this.bitmapCache=e}clearBitmapCache(){this.bitmapCache.clear()}shouldSkipNonDisplayableFrame(e,t,r){return!1}shouldPassthroughFrame(e,t,r,i){return{shouldPassthrough:!1,reason:"H.265 always re-encodes (transcoding to H.264)"}}shouldForceKeyframe(e,t,r,i){return this.compositionService.shouldForceKeyframe(e,t,r,i)}getPassthroughMode(){return!1}clearPassthroughMode(){}resetForNewBatch(){this.clearBitmapCache()}reset(){this.resetForNewBatch()}close(){this.clearBitmapCache()}},yt=class{constructor(){w(this,"compositionService");w(this,"mustReencodeUntilKeyframe",!1);w(this,"isInPassthroughMode",!1);w(this,"bitmapCache",new Map);this.compositionService=new Ve}detectBoundary(e,t){const r=this.compositionService.getCompositionState(t);return{isEnteringComposite:r.isEnteringComposite,isLeavingComposite:r.isLeavingComposite}}hasCachedBitmap(e){return Array.from(this.bitmapCache.keys()).some(t=>1>Math.abs(t-e))}getCachedBitmap(e){for(const[t,r]of this.bitmapCache.entries())if(1>Math.abs(t-e))return this.bitmapCache.delete(t),r}setBitmapCache(e){this.bitmapCache=e}clearBitmapCache(){this.bitmapCache.clear()}shouldPassthroughFrame(e,t,r,i){return e?{shouldPassthrough:!1,reason:"has overlays"}:t?(this.mustReencodeUntilKeyframe=!0,{shouldPassthrough:!1,reason:"leaving composite"}):r?{shouldPassthrough:!1,reason:"keyframe forced"}:this.mustReencodeUntilKeyframe?i?(this.mustReencodeUntilKeyframe=!1,this.isInPassthroughMode=!0,{shouldPassthrough:!0,reason:"source keyframe after re-encode chain"}):{shouldPassthrough:!1,reason:"awaiting source keyframe"}:(this.isInPassthroughMode=!0,{shouldPassthrough:!0,reason:"no overlays, no keyframe needed"})}shouldSkipNonDisplayableFrame(e,t,r){return e.isDisplayable===!1&&!(t||r)}shouldForceKeyframe(e,t,r,i){return this.compositionService.shouldForceKeyframe(e,t,r,i||this.mustReencodeUntilKeyframe)}getPassthroughMode(){return this.isInPassthroughMode}clearPassthroughMode(){this.isInPassthroughMode=!1}resetForNewBatch(){this.mustReencodeUntilKeyframe=!1,this.isInPassthroughMode=!1}reset(){this.resetForNewBatch(),this.clearBitmapCache()}close(){this.clearBitmapCache()}},Mt=class{constructor(e){w(this,"decoderService",null);w(this,"encoder",null);w(this,"config");w(this,"tiledImages",[]);w(this,"mediaItems",[]);w(this,"transitionItems",[]);w(this,"activeImageIndex",0);w(this,"compositionService",new Ve);w(this,"webCodecsCodec");w(this,"encoderCodec","");w(this,"isTranscoding",!1);w(this,"progressCallback");w(this,"processingStartTimeMs",0);w(this,"h264Processor",null);w(this,"h265Processor",null);w(this,"vp8vp9Processor",null);w(this,"codecHandler",null);w(this,"timestampOffset",0);w(this,"explicitTranscodeTimestampOffset",null);w(this,"currentSegmentGuid",null);w(this,"currentFilterCss","");w(this,"totalDurationMs",0);w(this,"watermarkEnabled",!0);w(this,"unlicensedWatermark",!1);w(this,"isReversed",!1);w(this,"reversedBitmaps",[]);w(this,"abortSignal",null);w(this,"videoOverlayProvider",null);w(this,"videoOverlayEndTimestamps",[]);this.config=e,this.webCodecsCodec=me(e.videoCodec,e.videoCodecPrivate)}checkAborted(){var e;if((e=this.abortSignal)!=null&&e.aborted)throw new DOMException("Export cancelled","AbortError")}async rotateBitmap(e,t){const r=t===90||t===270,i=r?e.height:e.width,s=r?e.width:e.height,a=new OffscreenCanvas(i,s),o=a.getContext("2d");if(!o)throw Error("Failed to get 2D context for frame rotation");return t===90?(o.translate(i,0),o.rotate(Math.PI/2)):t===180?(o.translate(i,s),o.rotate(Math.PI)):t===270&&(o.translate(0,s),o.rotate(-Math.PI/2)),o.drawImage(e,0,0),createImageBitmap(a)}getDefaultCodecCapabilities(){const e=!!this.config.videoCodecPrivate,t=(this.webCodecsCodec.toLowerCase().startsWith("avc1")||this.webCodecsCodec.toLowerCase().startsWith("h264"))&&!e;return{webCodecsCodec:this.webCodecsCodec,requiresKeyframeAfterConfigure:t}}getEncoderCodec(){return this.encoderCodec}setCurrentSegmentGuid(e){this.currentSegmentGuid=e}setCurrentFilterCss(e){this.currentFilterCss=e}setReversed(e){this.isReversed=e,this.reversedBitmaps=[]}setVideoOverlayProvider(e){this.videoOverlayProvider=e}setVideoOverlayEndTimestamps(e){this.videoOverlayEndTimestamps=[...new Set(e)].sort((t,r)=>t-r)}isFirstFrameAfterVideoOverlayEnd(e,t){if(this.videoOverlayEndTimestamps.length===0)return!1;const r=Math.max(t,50);for(const i of this.videoOverlayEndTimestamps)if(e>=i&&i+r>e)return!0;return!1}async encodeReversedBitmaps(e){if(this.reversedBitmaps.length===0)return[];const t=this.reversedBitmaps.map(a=>({timestamp:a.timestamp,duration:a.duration})),r=this.reversedBitmaps.map(a=>a.bitmap);r.reverse();const i=[];let s=-1/0;for(let a=0;t.length>a;a++){this.checkAborted();const{timestamp:o,duration:n}=t[a],d=r[a],l=o-e,c=a===0||l-s>=2e3;c&&(s=l);const h=await this.encoder.encodeFrame(d,l,n,c);d.close(),i.push(h)}return this.reversedBitmaps=[],i}async finalizeProcessedFrames(e,t){return this.isReversed&&this.reversedBitmaps.length>0?{frames:await this.encodeReversedBitmaps(t),timestampOffset:t}:{frames:e,timestampOffset:t}}setTimestampOffset(e){this.timestampOffset=e}async resetEncoderForCleanGop(){this.encoder&&await this.encoder.resetForCleanGop()}setExplicitTranscodeTimestampOffset(e){this.explicitTranscodeTimestampOffset=e}getAvcCBox(){return this.encoder&&this.encoderCodec.toLowerCase().startsWith("avc1")?this.encoder.buildAvcCBox():null}async initialize(e){var d;let t;if(this.processingStartTimeMs=Date.now(),this.progressCallback=e.onProgress,this.mediaItems=e.mediaItems,this.totalDurationMs=e.videoDuration,this.watermarkEnabled=e.watermarkEnabled??!0,this.unlicensedWatermark=e.unlicensedWatermark??!1,this.config.demuxer)try{const l=await this.config.demuxer.getCodecCapabilities();t={webCodecsCodec:l.webCodecsCodec,requiresKeyframeAfterConfigure:l.requiresKeyframeAfterConfigure??!1},this.webCodecsCodec=t.webCodecsCodec}catch{t=this.getDefaultCodecCapabilities()}else t=this.getDefaultCodecCapabilities();this.tiledImages=await Xt(e.mediaItems,e.videoDuration,e.videoWidth,e.videoHeight,e.getFileForItem),this.transitionItems=[];for(const l of e.mediaItems)if((l.type==="video"||l.type==="title")&&l.items)for(const c of l.items)c.type==="transition"&&this.transitionItems.push(c);await this.loadFrameChildItems(e.mediaItems,e.videoDuration,e.videoWidth,e.videoHeight);const r=(d=this.config.demuxer)==null?void 0:d.codecType;this.codecHandler=ke(r)?new bt(this.tiledImages):Se(r)?new wt(this.tiledImages):new yt,this.config.demuxer&&(this.decoderService=new je({matroskaId:this.config.videoCodec,webCodecsCodec:this.webCodecsCodec,width:this.config.sourceWidth||this.config.videoWidth,height:this.config.sourceHeight||this.config.videoHeight,codecPrivate:this.config.videoCodecPrivate,requiresKeyframeAfterConfigure:t.requiresKeyframeAfterConfigure,codecType:this.config.demuxer.codecType}));let i=this.webCodecsCodec;this.config.targetCodec&&(i=me(this.config.targetCodec,void 0),p.emit(`Cross-codec transcoding: source=${this.webCodecsCodec}, target=${i}`,"debug"));let s=i;const a=await ot(i,this.config.videoWidth,this.config.videoHeight);if(a)s=a;else if(i.toLowerCase()==="vp9"||i==="vp9"){const l=await ot("vp8",this.config.videoWidth,this.config.videoHeight);if(!l){const c="[FrameProcessor] No VP9 or VP8 variant supported for encoding. This browser may not support VP8/VP9 video encoding.";throw p.emit(c,"error"),Error(c)}s=l}else{if(i.toLowerCase().startsWith("avc1")){const l="[FrameProcessor] No H.264 variant supported for encoding. This browser may not support H.264 video encoding. H.264 frame composition requires native H.264 encoding support.";throw p.emit(l,"error"),Error(l)}s=i}this.isTranscoding=this.webCodecsCodec!==s;const o=this.config.bitrate||5e6,n=this.config.quality||"quality";p.emit(`FrameProcessor creating encoder: bitrate=${o} bps (${(o/1e6).toFixed(1)} Mbps), quality=${n}, codec=${s}`,"debug"),this.encoder=new bi({codec:s,width:this.config.videoWidth,height:this.config.videoHeight,frameRate:this.config.frameRate||30,bitrate:o,quality:n,needsSnapToKeyFrame:this.config.needsSnapToKeyFrame,sourceCodecPrivate:this.config.videoCodecPrivate}),this.encoderCodec=s,await this.encoder.initialize()}async processFrame(e,t=!1){var f,u,v,E,F;if(this.checkAborted(),!this.decoderService||!this.encoder)throw Error("FrameProcessor not initialized");if(e.isDisplayable===!1){if(!this.codecHandler.shouldSkipNonDisplayableFrame(e,this.isTranscoding,this.hasActiveOverlays()))try{(((f=this.codecHandler)==null?void 0:f.getCachedBitmap(e.timestamp))??await this.decoderService.decodeFrame(e.data,e.timestamp,e.isKeyFrame??!1)).close()}catch{}return{data:new Uint8Array(0),timestamp:e.timestamp,duration:e.duration??0,isKeyFrame:!1}}this.prunExpiredImages(e.timestamp);const r=this.getOverlappingImages(e.timestamp),i=r.length>0,s=this.codecHandler.detectBoundary(e,i),a=s.isEnteringComposite,o=s.isLeavingComposite;!t&&this.isFirstFrameAfterVideoOverlayEnd(e.timestamp,e.duration??33)&&(t=!0);const n=((u=this.codecHandler)==null?void 0:u.hasCachedBitmap(e.timestamp))??!1,d=this.currentFilterCss.length>0,l=this.getSegmentRevealScale(e.timestamp),c=l!==void 0&&1>l;if(!n&&!d&&!c&&this.codecHandler.shouldPassthroughFrame(i,o,t,e.isKeyFrame??!1).shouldPassthrough)return{data:e.data,timestamp:e.timestamp,duration:e.duration??0,isKeyFrame:e.isKeyFrame??!1};if(this.codecHandler.getPassthroughMode()&&this.codecHandler.clearPassthroughMode(),!i&&!d&&!c&&o){const b=(v=this.codecHandler)==null?void 0:v.getCachedBitmap(e.timestamp);if(b)try{const S=e.timestamp-this.timestampOffset,y=await this.encoder.encodeFrame(b,S,e.duration??0,!0);return b.close(),y}catch{b.close()}return{data:e.data,timestamp:e.timestamp,duration:e.duration??0,isKeyFrame:e.isKeyFrame??!1}}if(e.data.byteLength===0)throw Error(`[CRITICAL] Frame at ${e.timestamp}ms has EMPTY data (0 bytes)!`);let h=null;const m=(E=this.codecHandler)==null?void 0:E.getCachedBitmap(e.timestamp);if(m)h=m;else{const b=(F=this.config.demuxer)==null?void 0:F.codecType;if(ke(b))return p.emit(`H.265 cache miss at ${e.timestamp}ms - skipping frame (batch decode did not produce bitmap)`,"debug"),{data:new Uint8Array(0),timestamp:e.timestamp,duration:e.duration??0,isKeyFrame:!1};try{h=await this.decoderService.decodeFrame(e.data,e.timestamp,e.isKeyFrame??!1)}catch(S){return p.emit(`Failed to decode frame at ${e.timestamp}ms: ${S instanceof Error?S.message:S+""}`,"error"),{data:new Uint8Array(0),timestamp:e.timestamp,duration:e.duration??0,isKeyFrame:!1}}}if(this.config.sourceRotation&&this.config.sourceRotation!==0&&h){const b=await this.rotateBitmap(h,this.config.sourceRotation);h.close(),h=b}if(this.isReversed&&h){let b=h;if(i||d||c){const S=this.compositionService.convertToCompositedImages(r);b=await Ce(h,S,this.config.videoWidth,this.config.videoHeight,d?this.currentFilterCss:void 0,e.timestamp,this.totalDurationMs,this.watermarkEnabled,l,this.unlicensedWatermark),h.close()}return this.videoOverlayProvider&&(b=await this.compositeVideoOverlays(b,e.timestamp)),this.reversedBitmaps.push({bitmap:b,timestamp:e.timestamp,duration:e.duration??0}),{data:new Uint8Array(0),timestamp:e.timestamp,duration:e.duration??0,isKeyFrame:!1}}try{let b=!1;if(this.videoOverlayProvider&&h){const S=h;h=await this.compositeVideoOverlays(h,e.timestamp),h!==S&&(b=!0)}if((i||d||c)&&h){const S=this.compositionService.convertToCompositedImages(r),y=await Ce(h,S,this.config.videoWidth,this.config.videoHeight,d&&!b?this.currentFilterCss:void 0,e.timestamp,this.totalDurationMs,this.watermarkEnabled,l,this.unlicensedWatermark);h.close();const g=this.codecHandler.shouldForceKeyframe(e.isKeyFrame??!1,a,o,t),x=e.timestamp-this.timestampOffset,k=await this.encoder.encodeFrame(y,x,e.duration??0,g);return y.close(),k}{const S=this.codecHandler.shouldForceKeyframe(e.isKeyFrame??!1,a,o,t),y=this.watermarkEnabled&&this.totalDurationMs>0&&e.timestamp>=this.totalDurationMs-5e3||this.unlicensedWatermark,g=y?await Ce(h,[],this.config.videoWidth,this.config.videoHeight,void 0,e.timestamp,this.totalDurationMs,this.watermarkEnabled,void 0,this.unlicensedWatermark):h;y&&h.close();const x=e.timestamp-this.timestampOffset,k=await this.encoder.encodeFrame(g,x,e.duration??0,S);return g.close(),k}}catch(b){return h&&h.close(),p.emit(`Error processing frame at ${e.timestamp}ms: ${b instanceof Error?b.message:b+""}`,"error"),{data:new Uint8Array(0),timestamp:e.timestamp,duration:e.duration??0,isKeyFrame:!1}}}async compositeVideoOverlays(e,t){if(!this.videoOverlayProvider)return e;const r=await this.videoOverlayProvider(t);if(r.length===0)return e;const i=this.config.videoWidth,s=this.config.videoHeight,a=new OffscreenCanvas(i,s),o=a.getContext("2d");if(!o)return e;this.currentFilterCss.length>0&&(o.filter=this.currentFilterCss),o.drawImage(e,0,0,i,s),o.filter="none",e.close();for(const n of r)n.filterCss&&(o.filter=n.filterCss),n.isFullscreen?o.drawImage(n.bitmap,0,0,i,s):o.drawImage(n.bitmap,n.x/100*i,n.y/100*s,n.width/100*i,n.height/100*s),n.filterCss&&(o.filter="none"),n.bitmap.close();return createImageBitmap(a)}async processFrames(e,t=!1){var E,F,b,S;const r=[];(E=this.codecHandler)==null||E.resetForNewBatch();const i=(F=this.config.demuxer)==null?void 0:F.codecType,s=Se(i);p.emit(`[processFrames] frames=${e.length}, codecType=${i}, isH264=${s}, firstFrameTs=${(b=e[0])==null?void 0:b.timestamp}`,"debug"),this.config.videoCodec.toLowerCase().includes("avc");const a=new Map;let o=1/0;for(const y of this.tiledImages)o>y.startTimeMs&&(o=y.startTimeMs);for(const y of this.mediaItems)y.type==="image"&&o>y.startTimeMs&&(o=y.startTimeMs);for(const y of this.transitionItems)o>y.startTimeMs&&(o=y.startTimeMs);p.emit(`[processFrames] earliestCompositeTime=${o}, tiledImages=${this.tiledImages.length}, mediaItems=${this.mediaItems.length}`,"debug");const n=(S=this.config.demuxer)==null?void 0:S.codecType,d=Se(n);if(d&&!isFinite(o)){if(this.explicitTranscodeTimestampOffset!==null)this.timestampOffset=this.explicitTranscodeTimestampOffset;else{let g=1/0;for(const x of e)if(g>x.timestamp&&x.timestamp>=0&&x.isKeyFrame){g=x.timestamp;break}if(!isFinite(g))for(const x of e)g>x.timestamp&&x.timestamp>=0&&(g=x.timestamp);this.timestampOffset=g}this.h264Processor=new pt({decoderService:this.decoderService,encoder:this.encoder,timestampOffset:this.timestampOffset,progressCallback:this.progressCallback,processingStartTimeMs:this.processingStartTimeMs,processFrameFn:this.processFrame.bind(this),getOverlappingImages:this.getOverlappingImages.bind(this),h264Handler:this.codecHandler,abortSignal:this.abortSignal});const y=await this.h264Processor.processFrames(e);return this.finalizeProcessedFrames(y,this.timestampOffset)}const l=ke(n);if(l&&!isFinite(o)){if(this.explicitTranscodeTimestampOffset!==null)this.timestampOffset=this.explicitTranscodeTimestampOffset;else{let g=1/0;for(const x of e)if(g>x.timestamp&&x.timestamp>=0&&x.isKeyFrame){g=x.timestamp;break}if(!isFinite(g))for(const x of e)g>x.timestamp&&x.timestamp>=0&&(g=x.timestamp);this.timestampOffset=g}this.h265Processor=new gt({decoderService:this.decoderService,encoder:this.encoder,timestampOffset:this.timestampOffset,progressCallback:this.progressCallback,processingStartTimeMs:this.processingStartTimeMs,processFrameFn:this.processFrame.bind(this),getOverlappingImages:this.getOverlappingImages.bind(this),h265Handler:this.codecHandler,abortSignal:this.abortSignal,isReversed:this.isReversed});const y=await this.h265Processor.processFrames(e);return this.finalizeProcessedFrames(y,this.timestampOffset)}if(!d&&!l&&!isFinite(o)){let y=0;if(this.explicitTranscodeTimestampOffset!==null)y=this.explicitTranscodeTimestampOffset;else{let x=1/0;for(const k of e)x>k.timestamp&&k.timestamp>=0&&(x=k.timestamp);y=x}this.vp8vp9Processor=new vt({decoderService:this.decoderService,encoder:this.encoder,timestampOffset:y,progressCallback:this.progressCallback,processingStartTimeMs:this.processingStartTimeMs,processFrameFn:this.processFrame.bind(this),getOverlappingImages:this.getOverlappingImages.bind(this),vp8vp9Handler:this.codecHandler,abortSignal:this.abortSignal});const g=await this.vp8vp9Processor.processFrames(e);return this.finalizeProcessedFrames(g,y)}if(!isFinite(o)){let y=1/0;for(const $ of e)($.trackNumber??1)===1&&y>$.timestamp&&(!t&&0>$.timestamp||(y=$.timestamp));isFinite(y)||(y=0);const g=y,x=this.isTranscoding||t;let k=0;for(const $ of e){const M=$.timestamp-g;if(0>M){if($.isKeyFrame&&x)try{await this.processFrame($,!1)}catch{}continue}k++;let C=$.isKeyFrame??!1;if(x){const P=$.trackNumber||1,T=a.get(P)??-1/0;k!==1&&2e3>M-T||(C=!0,a.set(P,M))}if(x&&C){const P=await this.processFrame({...$,isKeyFrame:!0},!0);r.push({...P,timestamp:M,isKeyFrame:!0,compositionOffset:0,trackNumber:$.trackNumber})}else r.push({data:$.data,timestamp:M,duration:$.duration??0,isKeyFrame:C,compositionOffset:$.compositionOffset,trackNumber:$.trackNumber})}return{frames:r,timestampOffset:g}}let c=-1;for(let y=0;e.length>y;y++)if(o>=e[y].timestamp&&e[y].isKeyFrame&&e[y].isDisplayable!==!1)c=y;else if(e[y].timestamp>o)break;let h=0;if(0>c){for(let y=0;e.length>y;y++)if(e[y].isKeyFrame&&e[y].isDisplayable!==!1){h=y;break}}else h=c;let m=0,f=1/0;for(const y of e)y.timestamp>=0&&f>y.timestamp&&(f=y.timestamp);if(m=f!==1/0?f:0,this.isTranscoding&&this.webCodecsCodec.toLowerCase().startsWith("avc1")){const y=e.findIndex(g=>g.isKeyFrame);0>y||(h=y,y>0&&!this.config.videoCodecPrivate&&p.emit(`[FrameProcessor] WARNING: H.264 transcoding without codecPrivate - skipping first ${y} frames before keyframe at index ${h}. First keyframe at ${e[h].timestamp}ms, min positive timestamp=${f}ms. Normalizing timestamps with offset=${m}ms to start output at 0ms.`,"warn"))}const u=this.hasActiveOverlays();if(d){this.h264Processor=new pt({decoderService:this.decoderService,encoder:this.encoder,timestampOffset:m,progressCallback:this.progressCallback,processingStartTimeMs:this.processingStartTimeMs,processFrameFn:this.processFrame.bind(this),getOverlappingImages:this.getOverlappingImages.bind(this),h264Handler:this.codecHandler,abortSignal:this.abortSignal});const y=await this.h264Processor.processFrames(e);return this.finalizeProcessedFrames(y,m)}if(l){this.h265Processor=new gt({decoderService:this.decoderService,encoder:this.encoder,timestampOffset:m,progressCallback:this.progressCallback,processingStartTimeMs:this.processingStartTimeMs,processFrameFn:this.processFrame.bind(this),getOverlappingImages:this.getOverlappingImages.bind(this),h265Handler:this.codecHandler,abortSignal:this.abortSignal,isReversed:this.isReversed});const y=await this.h265Processor.processFrames(e);return this.finalizeProcessedFrames(y,m)}if(!d&&!l){this.vp8vp9Processor=new vt({decoderService:this.decoderService,encoder:this.encoder,timestampOffset:m,progressCallback:this.progressCallback,processingStartTimeMs:this.processingStartTimeMs,processFrameFn:this.processFrame.bind(this),getOverlappingImages:this.getOverlappingImages.bind(this),vp8vp9Handler:this.codecHandler,abortSignal:this.abortSignal});const y=await this.vp8vp9Processor.processFrames(e);return this.finalizeProcessedFrames(y,m)}for(let y=0;e.length>y;y++)try{const g=e[y],x=g.timestamp-m,k=g.trackNumber||1,$=a.get(k)??-1/0,M=ti(this.mediaItems,g.timestamp).length>0,C=this.codecHandler.shouldPassthroughFrame(M,!1,!1,g.isKeyFrame??!1),P=!(y!==h&&2e3>x-$||C.shouldPassthrough);if(P&&a.set(k,x),h>y&&this.isTranscoding&&this.webCodecsCodec.toLowerCase().startsWith("avc1")&&!u)continue;if(h>y&&!this.isTranscoding)if(r.length===0&&u){const T=await this.processFrame(g,!0);r.push({...T,timestamp:x,isKeyFrame:!0,compositionOffset:0,trackNumber:g.trackNumber})}else r.push({data:g.data,timestamp:x,duration:g.duration??0,isKeyFrame:g.isKeyFrame??!1,compositionOffset:g.compositionOffset,trackNumber:g.trackNumber});else if(y===h){const T=await this.processFrame(g,!0);r.push({...T,timestamp:x,isKeyFrame:!0,compositionOffset:0,trackNumber:g.trackNumber})}else{const T=await this.processFrame(g,P);r.push({...T,timestamp:x,isKeyFrame:!!P||T.isKeyFrame,compositionOffset:0,trackNumber:g.trackNumber})}if(this.progressCallback){const T=Date.now(),I=T-this.processingStartTimeMs,V=y-h+1,z=e.length-h;this.progressCallback({percentage:Math.round(V/z*100),frameProcessed:y+1,totalFrames:e.length,elapsedTimeMs:I,estimatedTimeRemainingMs:Math.round((z-V)*(z>0?I/V:0)),startTimeMs:this.processingStartTimeMs,currentTimeMs:T})}}catch(g){throw p.emit(`Failed to process frame at ${e[y].timestamp}ms: ${g instanceof Error?g.message:g+""}`,"error"),g}const v=r.filter(y=>y.data.byteLength>0);return v.length===0&&p.emit("All frames were filtered out during processing. Check for decoder errors.","error"),this.h264Processor&&this.h264Processor.close(),this.h265Processor&&this.h265Processor.close(),this.vp8vp9Processor&&this.vp8vp9Processor.close(),this.codecHandler&&this.codecHandler.close(),{frames:v,timestampOffset:m}}prunExpiredImages(e){for(;this.tiledImages.length>this.activeImageIndex&&e>=this.tiledImages[this.activeImageIndex].startTimeMs+this.tiledImages[this.activeImageIndex].durationMs;)this.activeImageIndex++}getSegmentRevealScale(e){for(const t of this.transitionItems){if(t.startTimeMs>e||e>=t.startTimeMs+t.durationMs)continue;const r=$e((e-t.startTimeMs)/t.durationMs),i=ze(t.transitionType,r);if(i!==void 0)return i}}getOverlappingImages(e){const t=this.tiledImages.filter(i=>e>=i.startTimeMs&&i.startTimeMs+i.durationMs>e&&(this.currentSegmentGuid===null||i.groupId===void 0||i.groupId===this.currentSegmentGuid)).map(i=>{if(!(i.fadeInDurationMs||i.fadeOutDurationMs||i.startTransitionType||i.endTransitionType))return i;const s=e-i.startTimeMs;let a,o,n=1;if(i.fadeInDurationMs&&i.fadeInDurationMs>0&&s>=0&&i.fadeInDurationMs>s)if(i.startTransitionType){const d=$e(s/i.fadeInDurationMs);a=lt(i.startTransitionType,d,i.overlayWidth??i.width,i.overlayHeight??i.height);const l=ze(i.startTransitionType,d);l!==void 0&&(o=l)}else n=Math.min(n,s/i.fadeInDurationMs);if(i.fadeOutDurationMs&&i.fadeOutDurationMs>0){const d=i.durationMs-s;if(i.fadeOutDurationMs>d)if(i.endTransitionType){const l=$e(1-d/i.fadeOutDurationMs),c=lt(i.endTransitionType,l,i.overlayWidth??i.width,i.overlayHeight??i.height);c&&(a=c);const h=ze(i.endTransitionType,l);h!==void 0&&(o=h)}else n=Math.min(n,d/i.fadeOutDurationMs)}return{...i,opacity:Math.max(0,Math.min(1,n)),clipRect:a,revealScale:o}}).sort((i,s)=>(i.zIndex||0)-(s.zIndex||0)),r=this.transitionItems.filter(()=>this.currentSegmentGuid===null||!0);for(const i of r){const s=i.startTimeMs;if(e>=s&&s+i.durationMs>=e){const a=$e((e-s)/i.durationMs),o=this.config.videoWidth,n=this.config.videoHeight,d=i.transitionType?ei(i.transitionType,a,o,n):void 0;if(d&&d.width>0&&d.height>0){const l=new Uint8Array(d.width*d.height*4);for(let c=0;l.length>c;c+=4)l[c]=0,l[c+1]=0,l[c+2]=0,l[c+3]=255;t.push({data:l,width:d.width,height:d.height,startTimeMs:s,durationMs:i.durationMs,x:d.x,y:d.y,overlayWidth:d.width,overlayHeight:d.height,zIndex:i.zIndex||999999,opacity:1})}else if(!d){const l=i.transitionType==="FadeIn"?1-a:a,c=new Uint8Array(o*n*4);for(let h=0;c.length>h;h+=4)c[h]=0,c[h+1]=0,c[h+2]=0,c[h+3]=255;t.push({data:c,width:o,height:n,startTimeMs:s,durationMs:i.durationMs,x:0,y:0,overlayWidth:o,overlayHeight:n,zIndex:i.zIndex||999999,opacity:l})}}}return t.sort((i,s)=>(i.zIndex||0)-(s.zIndex||0)),t}hasActiveOverlays(){return ii(this.mediaItems)||this.tiledImages.some(e=>e.isFrame)}async loadFrameChildItems(e,t,r,i){const s=[];for(const a of e)if(a.type==="video"&&a.items)for(const o of a.items)o.type==="frame"&&s.push({...o,parentVideoGuid:a.guid||""});for(const a of s){const o=Tt();if(!o.resolveFrameImage){p.emit("No frame asset resolver configured; skipping frame "+a.frameId,"warn");continue}let n;try{n=await o.resolveFrameImage(a.frameId)}catch(d){p.emit(`Frame asset resolver threw for ${a.frameId}: ${d}`,"error");continue}if(n)try{const d=typeof n=="string"?await(await fetch(n)).blob():n,l=d.type==="image/svg+xml"||(typeof n=="string"?n:"").endsWith(".svg"),c=new OffscreenCanvas(r,i).getContext("2d");if(!c)continue;if(l)await new Promise((f,u)=>{const v=URL.createObjectURL(d),E=new Image;E.onload=()=>{c.drawImage(E,0,0,r,i),URL.revokeObjectURL(v),f()},E.onerror=()=>{URL.revokeObjectURL(v),u(Error("Failed to load SVG frame image"))},E.src=v});else{const f=await createImageBitmap(d);c.drawImage(f,0,0,r,i),f.close()}const h=c.getImageData(0,0,r,i),m=new Uint8Array(h.data);this.tiledImages.push({data:m,width:r,height:i,startTimeMs:a.startTimeMs,durationMs:a.durationMs===-1?t:a.durationMs,x:0,y:0,overlayWidth:r,overlayHeight:i,zIndex:a.zIndex||999998,isFrame:!0,groupId:a.parentVideoGuid}),p.emit("Loaded frame overlay: "+a.frameId,"debug")}catch(d){p.emit(`Failed to load frame asset ${a.frameId}: ${d}`,"error")}else p.emit("Frame asset not resolved for frameId: "+a.frameId,"warn")}}async reinitializeDecoder(e,t,r){if(this.decoderService)try{await this.decoderService.close()}catch{}let i;this.h264Processor&&(this.h264Processor.close(),this.h264Processor=null),this.h265Processor&&(this.h265Processor.close(),this.h265Processor=null),this.vp8vp9Processor&&(this.vp8vp9Processor.close(),this.vp8vp9Processor=null),this.config.videoCodec=e,this.config.videoCodecPrivate=t,this.config.demuxer=r,this.webCodecsCodec=me(e,t);try{const a=await r.getCodecCapabilities();i={webCodecsCodec:a.webCodecsCodec,requiresKeyframeAfterConfigure:a.requiresKeyframeAfterConfigure??!1},this.webCodecsCodec=i.webCodecsCodec}catch{i=this.getDefaultCodecCapabilities()}const s=r.codecType;this.codecHandler&&this.codecHandler.close(),this.codecHandler=ke(s)?new bt(this.tiledImages):Se(s)?new wt(this.tiledImages):new yt,this.decoderService=new je({matroskaId:e,webCodecsCodec:this.webCodecsCodec,width:this.config.videoWidth,height:this.config.videoHeight,codecPrivate:t,requiresKeyframeAfterConfigure:i.requiresKeyframeAfterConfigure,codecType:r.codecType}),p.emit(`Reinitialized decoder for new source: ${e} (webCodecs: ${this.webCodecsCodec})`,"debug")}async processBlackFrame(e,t,r=!1){if(!this.encoder)throw Error("FrameProcessor not initialized");const i=new OffscreenCanvas(this.config.videoWidth,this.config.videoHeight),s=i.getContext("2d");if(!s)throw Error("Failed to get canvas 2D context for black frame");s.fillStyle="#000000",s.fillRect(0,0,this.config.videoWidth,this.config.videoHeight);let a=await createImageBitmap(i);const o=this.getOverlappingImages(e);if(o.length>0||this.watermarkEnabled&&this.totalDurationMs>0&&e>=this.totalDurationMs-5e3||this.unlicensedWatermark){const l=o.length>0?this.compositionService.convertToCompositedImages(o):[],c=await Ce(a,l,this.config.videoWidth,this.config.videoHeight,void 0,e,this.totalDurationMs,this.watermarkEnabled,void 0,this.unlicensedWatermark);a.close(),a=c}const n=e-this.timestampOffset,d=await this.encoder.encodeFrame(a,n,t,r);return a.close(),d}async processTitleFrame(e,t,r,i=!1){if(!this.encoder)throw Error("FrameProcessor not initialized");let s=await createImageBitmap(e.canvas);const a=this.getOverlappingImages(t);if(a.length>0||this.totalDurationMs>0&&t>=this.totalDurationMs-5e3||this.unlicensedWatermark){const d=a.length>0?this.compositionService.convertToCompositedImages(a):[],l=await Ce(s,d,this.config.videoWidth,this.config.videoHeight,void 0,t,this.totalDurationMs,this.watermarkEnabled,void 0,this.unlicensedWatermark);s.close(),s=l}const o=t-this.timestampOffset,n=await this.encoder.encodeFrame(s,o,r,i);return s.close(),n}async close(){if(this.h264Processor&&(this.h264Processor.close(),this.h264Processor=null),this.vp8vp9Processor&&(this.vp8vp9Processor.close(),this.vp8vp9Processor=null),this.codecHandler&&(this.codecHandler.close(),this.codecHandler=null),this.decoderService)try{await this.decoderService.close()}catch{}if(this.encoder)try{await this.encoder.close()}catch{}}},Mi=class{constructor(e){w(this,"encoder",null);w(this,"config");w(this,"encodedChunks",[]);w(this,"isConfigured",!1);w(this,"codecDescription",null);this.config=e}async initialize(){if(this.encoder)return;this.encoder=new AudioEncoder({output:(t,r)=>{var s;const i=new Uint8Array(t.byteLength);if(t.copyTo(i),this.encodedChunks.length===0&&i.filter(a=>a!==0).length===0&&p.emit("Warning: First encoded audio chunk is all zeros","warn"),this.encodedChunks.push({data:i,timestamp:t.timestamp,duration:t.duration??0,type:t.type}),((s=r==null?void 0:r.decoderConfig)==null?void 0:s.description)&&!this.codecDescription){const a=r.decoderConfig.description;if(a instanceof ArrayBuffer?this.codecDescription=new Uint8Array(a):ArrayBuffer.isView(a)&&(this.codecDescription=new Uint8Array(a.buffer,a.byteOffset,a.byteLength)),this.codecDescription&&this.codecDescription.length>=2){const o=(7&this.codecDescription[0])<<1|this.codecDescription[1]>>7&1,n=[96e3,88200,64e3,48e3,44100,32e3,24e3,22050,16e3,12e3,11025,8e3,7350],d=n.length>o?n[o]:null;d&&d!==this.config.sampleRate&&p.emit(`Audio encoder sample rate mismatch: configured ${this.config.sampleRate}Hz, but AudioSpecificConfig indicates ${d}Hz`,"warn")}}},error(t){p.emit("AudioEncoder error: "+t.message,"error")}});const e={codec:this.config.codec,sampleRate:this.config.sampleRate,numberOfChannels:this.config.numberOfChannels};this.config.bitrate&&(e.bitrate=this.config.bitrate);try{this.encoder.configure(e),this.isConfigured=!0}catch(t){const r="Failed to configure audio encoder: "+(t instanceof Error?t.message:t+"");throw p.emit(r,"error"),Error(r)}}encodeAudioChunk(e){if(!this.encoder||!this.isConfigured)throw Error("AudioEncoder not initialized");this.encoder.encode(e)}async flushAndCollect(){if(!this.encoder||!this.isConfigured)throw Error("AudioEncoder not initialized");return await this.encoder.flush(),[...this.encodedChunks]}async encodeAudioData(e){if(!this.encoder||!this.isConfigured)throw Error("AudioEncoder not initialized");const t=this.encodedChunks.length;return this.encoder.encode(e),await this.encoder.flush(),this.encodedChunks.slice(t)}async encodeAudioDataBatch(e){if(!this.encoder||!this.isConfigured)throw Error("AudioEncoder not initialized");return this.encodedChunks=[],new Promise((t,r)=>{try{for(const i of e)this.encoder.encode(i);this.encoder.flush().then(()=>{t([...this.encodedChunks])}).catch(r)}catch(i){r(i)}})}getCodecDescription(){return this.codecDescription}getEncodedChunks(){return[...this.encodedChunks]}clearEncodedChunks(){this.encodedChunks=[]}async close(){if(this.encoder)try{await this.encoder.flush(),this.encoder.close(),this.encoder=null,this.isConfigured=!1,this.encodedChunks=[]}catch{}}},Ci=class{constructor(e){w(this,"config");w(this,"tracks",new Map);this.config=e}addTrack(e){const t=this.tracks.get(e.id)||[];t.push(e),this.tracks.set(e.id,t)}addTracksFromTimeline(e,t){var r;for(const i of e){const s=t.get(i.id);s?(p.emit(`Adding audio track to mixer: ${i.fileName} - startTime=${i.startTimeMs}ms, duration=${i.durationMs}ms, volume=${i.volume??100}%, zIndex=${i.zIndex??0}, audioDataFrames=${s.numberOfFrames}, audioDataDurationMs=${(s.numberOfFrames/s.sampleRate*1e3).toFixed(0)}ms`,"debug"),this.addTrack({id:i.id,startTimeMs:i.startTimeMs,trimStartMs:i.trimStartMs,durationMs:i.durationMs,volume:i.volume??100,zIndex:i.zIndex??0,speed:i.speed??1,isReversed:i.isReversed,audioData:s,bleeps:(r=i.bleeps)==null?void 0:r.map(a=>({guid:a.guid,bleepKind:a.bleepKind,startTimeMs:a.startTimeMs,durationMs:a.durationMs}))})):p.emit(`Audio track '${i.fileName}' (id: ${i.id}) not found in audioDataMap. Available IDs: ${Array.from(t.keys()).join(", ")}`,"error")}}async mix(){const e=this.config.outputSampleRate,t=this.config.outputChannelCount,r=Math.ceil(this.config.totalDurationMs/1e3*e);p.emit(`AudioMixer.mix: totalDurationMs=${this.config.totalDurationMs.toFixed(2)}ms, totalSamples=${r}, sampleRate=${e}Hz, channels=${t}`,"debug");const i=[];for(let c=0;t>c;c++)i.push(new Float32Array(r));const s=[];for(const c of this.tracks.values())s.push(...c);s.sort((c,h)=>(c.zIndex??0)-(h.zIndex??0));for(const c of s)await this.mixSegment(c,i,e);let a=0;const o=Math.min(1e4,i[0].length),n=Math.max(1,Math.floor(i[0].length/o));for(let c=0;o>c;c++)Math.abs(i[0][Math.min(c*n,i[0].length-1)])>1e-4&&a++;a===0&&s.length>0&&p.emit("Warning: Mixed audio output is silent","warn");const d=1024*Math.floor(e/1024),l=[];for(let c=0;r>c;c+=d){const h=Math.min(d,r-c),m=Math.floor(c/e*1e6),f=[];for(let u=0;t>u;u++){const v=new ArrayBuffer(h*Float32Array.BYTES_PER_ELEMENT),E=new Float32Array(v);for(let F=0;h>F;F++)E[F]=i[u][c+F];f.push(E)}try{const u=this.interleavePlanarBuffers(f),v=new AudioData({format:"f32-planar",sampleRate:e,numberOfFrames:h,numberOfChannels:t,timestamp:m,data:u});l.push(v)}catch(u){p.emit(`Failed to create AudioData chunk at offset ${c}: ${u instanceof Error?u.message:u+""}`,"error")}}return l}async mixSegment(e,t,r){var v,E;if(!e.audioData)return void p.emit("No audio data for segment "+e.id,"warn");const i=e.audioData,s=Math.floor(e.startTimeMs/1e3*r),a=e.volume/100,o=e.speed??1,n="t"in i,d=i.sampleRate,l=i.numberOfChannels,c=i.numberOfFrames,h=Math.floor(Math.max(0,e.trimStartMs-(i.i??0))/1e3*d),m=Math.min(c-h,Math.floor(e.durationMs*o/1e3*d));p.emit(`mixSegment: startTimeMs=${e.startTimeMs.toFixed(2)}ms → startSample=${s} (at ${(s/r*1e3).toFixed(2)}ms in output), trimStartMs=${e.trimStartMs.toFixed(2)}ms → trimOffsetSamples=${h}, duration=${e.durationMs.toFixed(2)}ms, sourceSamplesToRead=${m}, outputSampleRate=${r}Hz`,"debug");const f=d!==r||o!==1;if(f){const F=d/r>1?"downsampling":"upsampling";p.emit("Resampling audio...","log"),p.emit(`Audio ${F} for segment ${e.id}: ${d}Hz → ${r}Hz`,"debug")}const u=[];if(n){const F=i,b=F.channelBuffers[0];p.emit(`  Raw buffer details: sourceFrames=${c}, trimOffsetSamples=${h}, sourceSamplesToRead=${m}, actualBufferLength=${(b==null?void 0:b.length)||0}, readRange=[${h} to ${h+m}], sampleAtTrimPos=${((v=b==null?void 0:b[h])==null?void 0:v.toFixed(6))||"N/A"}, sampleAt0=${((E=b==null?void 0:b[0])==null?void 0:E.toFixed(6))||"N/A"}`,"debug");for(let S=0;l>S;S++){const y=F.channelBuffers[S].subarray(h,h+m);u.push(y)}}else{const F=i.format||"f32-planar",b=F.includes("s16")?2:4;try{for(let S=0;l>S;S++){const y=new ArrayBuffer(m*b);let g;if(i.copyTo(y,{planeIndex:S,frameOffset:h,frameCount:m}),F.includes("s16")){const x=new Int16Array(y);g=new Float32Array(m);for(let k=0;m>k;k++)g[k]=x[k]/32768}else if(F.includes("s32")){const x=new Int32Array(y);g=new Float32Array(m);for(let k=0;m>k;k++)g[k]=x[k]/2147483648}else g=new Float32Array(y);u.push(g)}}catch(S){return void p.emit(`Failed to copy audio data for segment ${e.id}: ${S instanceof Error?S.message:S+""}`,"error")}}if(e.isReversed)for(let F=0;u.length>F;F++)u[F].reverse();if(e.bleeps&&e.bleeps.length>0){for(let b=0;u.length>b;b++){const S=new Float32Array(u[b].length);S.set(u[b]),u[b]=S}const F=1e3;for(const b of e.bleeps){const S=Math.floor(b.startTimeMs/1e3*d*o),y=Math.floor(b.durationMs/1e3*d*o),g=Math.max(0,S),x=Math.min(m,g+y);if(b.bleepKind==="silent")for(let k=0;u.length>k;k++){const $=u[k];for(let M=g;x>M;M++)$[M]=0}else{const k=2*Math.PI*F/d,$=.6;for(let M=0;u.length>M;M++){const C=u[M];for(let P=g;x>P;P++)C[P]=Math.sin(k*(P-g))*$}}}}if(f){const F=r/(d*o);for(let b=0;Math.floor(m*F)>b;b++){const S=s+b;if(S>=t[0].length)break;const y=b/F,g=Math.floor(y),x=y-g;for(let k=0;Math.min(l,t.length)>k;k++){let $;if(m>g+1){const M=u[k][g];$=M+(u[k][g+1]-M)*x}else $=u[k][g];t[k][S]=Math.max(-1,Math.min(1,t[k][S]+$*a))}}}else for(let F=0;m>F;F++){const b=s+F;if(b>=t[0].length)break;for(let S=0;Math.min(l,t.length)>S;S++)t[S][b]=Math.max(-1,Math.min(1,t[S][b]+u[S][F]*a))}}interleavePlanarBuffers(e){const t=e.length,r=e[0].length,i=new Float32Array(t*r);for(let s=0;t>s;s++)i.set(e[s],s*r);return i.buffer}clear(){this.tracks.clear()}},Si={0:[44100,48e3,32e3],2:[22050,24e3,16e3],3:[11025,12e3,8e3]},xi={0:[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320,0],2:[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160,0]},Fi={0:1152,2:576,3:576},Ct=class{static parse(e){const t=new Uint8Array(e);let r=0;r=this.skipID3v2Tag(t,r);const i=[];let s=0,a=0,o=0;for(;t.length-4>r;){if(t[r]!==255||224&~t[r+1]){r++;continue}const n=this.parseHeader(t,r);if(!n){r++;continue}if(r+n.frameSize>t.length)break;a===0&&(a=n.sampleRate,o=n.channels);const d=Math.floor(n.samplesPerFrame/n.sampleRate*1e6),l=t.slice(r,r+n.frameSize);i.push({data:l,timestamp:s,duration:d,sampleRate:n.sampleRate,channels:n.channels,samplesPerFrame:n.samplesPerFrame}),s+=d,r+=n.frameSize}if(i.length===0)throw Error("No valid MP3 frames found in file");return{frames:i,sampleRate:a,channels:o,duration:s/1e6}}static skipID3v2Tag(e,t){return t+10>e.length||e[t]!==73||e[t+1]!==68||e[t+2]!==51?t:t+10+((127&e[t+6])<<21|(127&e[t+7])<<14|(127&e[t+8])<<7|127&e[t+9])}static parseHeader(e,t){if(t+4>e.length)return null;const r=e[t+1],i=e[t+2];if(e[t]!==255||224&~r)return null;const s=r>>3&3,a=s===0?3:s===2?2:s===3?0:-1;if(a===-1||(r>>1&3)!=1)return null;const o=i>>4&15;if(o===0||o===15)return null;const n=i>>2&3;if(n===3)return null;const d=i>>1&1,l=(e[t+3]>>6&3)==3?1:2,c=Si[a][n],h=Fi[a];return{frameSize:Math.floor(h/8*1e3*xi[a===0?0:2][o]/c)+d,sampleRate:c,channels:l,samplesPerFrame:h}}},We=class{constructor(e){w(this,"config");w(this,"decoder",null);w(this,"encoder",null);w(this,"mixer",null);w(this,"hasSourceAudio",!1);w(this,"isPassthrough",!1);w(this,"actualOutputCodec",null);w(this,"actualOutputSampleRate",48e3);w(this,"actualOutputChannels",2);this.config=e,this.hasSourceAudio=!!e.sourceAudioCodec}isPassthroughMode(){return this.isPassthrough}getSourceCodecInfo(){if(!this.hasSourceAudio)return null;let e=this.config.sourceAudioCodecPrivate;if(e&&(this.config.sourceAudioCodec==="mp4a"||this.config.sourceAudioCodec==="A_AAC")){const t=this.extractAudioSpecificConfig(e);t&&(e=t)}return{codec:this.config.sourceAudioCodec,codecPrivate:e,sampleRate:this.config.sourceAudioSampleRate||48e3,channels:this.config.sourceAudioChannels||2}}getOutputCodecInfo(){return{codec:this.config.outputCodec||"opus",sampleRate:this.config.outputSampleRate||48e3,channels:this.config.outputChannels||2}}static async detectActualSampleRate(e){const t=e.name.toLowerCase();if(t.endsWith(".wav")){const r=await e.arrayBuffer(),i=new Uint8Array(r),s=new DataView(r);if(String.fromCharCode(i[0],i[1],i[2],i[3])!=="RIFF")throw Error("Invalid WAV file: missing RIFF header");let a=12;for(;i.length-8>a;){const o=String.fromCharCode(i[a],i[a+1],i[a+2],i[a+3]),n=s.getUint32(a+4,!0);if(o==="fmt "){const d=s.getUint16(a+10,!0);return{sampleRate:s.getUint32(a+12,!0),channels:d}}a+=8+n}throw Error("Invalid WAV file: fmt chunk not found")}if(t.endsWith(".mp3")){const r=await e.arrayBuffer(),i=Ct.parse(r);let s=0,a=0;const o=new AudioDecoder({output(m){s===0&&(s=m.sampleRate,a=m.numberOfChannels),m.close()},error(m){p.emit("MP3 sample rate detection error: "+m.message,"error")}}),n={codec:"mp3",sampleRate:i.sampleRate,numberOfChannels:i.channels};if(!(await AudioDecoder.isConfigSupported(n)).supported)throw Error("MP3 codec not supported by browser");o.configure(n);const d=new Uint8Array(r);let l=0;10>d.length||d[0]!==73||d[1]!==68||d[2]!==51||(l=10+((127&d[6])<<21|(127&d[7])<<14|(127&d[8])<<7|127&d[9]));const c=d.slice(l,l+Math.min(1e4,d.length-l)),h=new EncodedAudioChunk({type:"key",timestamp:0,data:c});if(o.decode(h),await o.flush(),o.close(),s===0)throw Error("Failed to decode MP3 file to detect sample rate");return{sampleRate:s,channels:a}}if(t.endsWith(".m4a")||t.endsWith(".aac"))try{const r=await e.arrayBuffer(),i=new AudioContext,s=await i.decodeAudioData(r),a=s.sampleRate,o=s.numberOfChannels;return await i.close(),{sampleRate:a,channels:o}}catch(r){throw Error("Failed to decode M4A file: "+(r instanceof Error?r.message:r+""))}if(t.endsWith(".opus")||t.endsWith(".ogg")||t.endsWith(".webm"))try{const r=await e.arrayBuffer(),i=new AudioContext,s=await i.decodeAudioData(r),a=s.sampleRate,o=s.numberOfChannels;return await i.close(),{sampleRate:a,channels:o}}catch(r){return p.emit("Opus/Ogg sample rate detection failed, using default 48kHz: "+(r instanceof Error?r.message:r+""),"warn"),{sampleRate:48e3,channels:2}}return p.emit(`Unsupported audio format ${e.name}, using default 48kHz stereo`,"warn"),{sampleRate:48e3,channels:2}}static async detectAudioSampleRate(e){const t=e.name.toLowerCase();if(t.endsWith(".mp3"))return-1;if(t.endsWith(".wav")){const r=await e.arrayBuffer(),i=new Uint8Array(r),s=new DataView(r);if(String.fromCharCode(i[0],i[1],i[2],i[3])!=="RIFF")throw Error("Invalid WAV file: missing RIFF header");let a=12;for(;i.length-8>a;){const o=String.fromCharCode(i[a],i[a+1],i[a+2],i[a+3]),n=s.getUint32(a+4,!0);if(o==="fmt ")return s.getUint32(a+12,!0);a+=8+n}throw Error("Invalid WAV file: fmt chunk not found")}return 48e3}async initialize(e){const t=this.config.outputSampleRate||48e3,r=this.config.outputChannels||2;let i=this.config.outputCodec||"opus";const s=this.config.outputBitrate||128e3;let a=i;i==="aac"&&(a="mp4a.40.2");let o={codec:a,sampleRate:t,numberOfChannels:r,bitrate:s};try{if(!(await AudioEncoder.isConfigSupported(o)).supported){if(i!=="aac")throw Error(`Audio codec ${a} is not supported by this browser`);{const n=[{codec:"mp4a.40.2",sampleRate:48e3,bitrate:128e3},{codec:"mp4a.40.2",sampleRate:44100,bitrate:128e3},{codec:"mp4a.40.2",sampleRate:48e3,bitrate:192e3},{codec:"mp4a.40.2",sampleRate:44100,bitrate:192e3}];let d=!1;for(const l of n){const c={codec:l.codec,sampleRate:l.sampleRate,numberOfChannels:r,bitrate:l.bitrate};try{if((await AudioEncoder.isConfigSupported(c)).supported){a=l.codec,o=c,l.sampleRate!==t&&(p.emit(`AAC: using ${l.sampleRate}Hz (${t}Hz not supported)`,"debug"),this.actualOutputSampleRate=l.sampleRate),d=!0;break}}catch{}}if(!d&&(p.emit("AAC audio codec not supported by browser, falling back to Opus","warn"),i="opus",a="opus",o={codec:a,sampleRate:t,numberOfChannels:r,bitrate:s},!(await AudioEncoder.isConfigSupported(o)).supported))throw Error("Neither AAC nor Opus audio codecs are supported by this browser")}}}catch(n){throw p.emit("Audio encoder validation failed: "+(n instanceof Error?n.message:n+""),"error"),n}this.encoder=new Mi({codec:o.codec,sampleRate:o.sampleRate,numberOfChannels:o.numberOfChannels,bitrate:o.bitrate}),await this.encoder.initialize(),this.mixer=new Ci({outputSampleRate:o.sampleRate,outputChannelCount:r,totalDurationMs:e.maxDurationMs}),this.actualOutputCodec=i,this.actualOutputSampleRate=o.sampleRate,this.actualOutputChannels=o.numberOfChannels,p.emit(`AudioProcessor initialized: ${i} (${o.codec}) @ ${o.sampleRate}Hz, ${o.numberOfChannels}ch, ${o.bitrate}bps`,"debug")}async processAudio(e){var u,v,E,F;this.isPassthrough=!1;const t=e.droppedAudio.filter(b=>b.isVideoAudio),r=t[0],i=r!==void 0&&(r.volume??100)>0,s=e.droppedAudio.some(b=>!b.isVideoAudio&&b.audioFile instanceof File);if(!i&&!s)return p.emit("No audio sources to process, skipping audio encoding","log"),[];const a=r?r.volume??100:0,o=r?r.startTimeMs??0:0,n=r?r.durationMs:e.videoDurationMs,d=r?r.trimStartMs??0:0,l=r?r.maxDurationMs:void 0;if(t.length===1&&i&&!s&&a===100&&o===0&&d===0&&(!r||!l||n===l))return this.isPassthrough=!0,[];if(i&&!s){const b=[];a!==100&&b.push(`volume=${a}%`),o!==0&&b.push(`startTime=${o}ms`),d!==0&&b.push(`trimStartMs=${d}ms`),r&&l&&n!==l&&b.push(`duration=${n}ms (source file=${l}ms) - audio has been terminated/trimmed`),p.emit(`Audio mixing required: Video audio has been modified (${b.join(", ")})`,"debug")}else s&&p.emit("Audio mixing required: Timeline audio tracks present","debug");if(this.isPassthrough=!1,!this.mixer||!this.encoder)throw Error("AudioProcessor not initialized");const c=new Map;if(await this.processTimelineAudio(e,c),e.droppedAudio.length>0){p.emit(`Adding ${e.droppedAudio.length} audio track(s) to mixer...`,"debug");const b=[];for(const S of e.droppedAudio)c.has(S.id)||b.push(`${S.fileName} (id: ${S.id})`);b.length>0&&p.emit(`WARNING: ${b.length} audio track(s) not found in audioDataMap. Ensure droppedAudio[].id matches mediaItems[].guid. Missing: ${b.join(", ")}`,"warn"),p.emit(`[AudioProcessor] Passing ${e.droppedAudio.length} tracks to mixer:`,"debug"),e.droppedAudio.forEach((S,y)=>{p.emit(`  Track ${y}: id=${S.id}, fileName=${S.fileName}, startTimeMs=${S.startTimeMs.toFixed(2)}, trimStartMs=${S.trimStartMs.toFixed(2)}, durationMs=${S.durationMs.toFixed(2)}, isVideoAudio=${S.isVideoAudio}`,"debug")}),this.mixer.addTracksFromTimeline(e.droppedAudio,c)}const h=e.droppedAudio.filter(b=>c.has(b.id)).length;if(h===0)return p.emit("No audio tracks to mix, skipping audio encoding","log"),[];p.emit(`Mixing ${h} audio track(s)...`,"debug");const m=await this.mixer.mix();p.emit(`Mixed audio: ${m.length} AudioData chunks, first chunk: timestamp=${((u=m[0])==null?void 0:u.timestamp)||0}us, last chunk: timestamp=${((v=m[m.length-1])==null?void 0:v.timestamp)||0}us`,"debug");for(const b of c.values())b.close();c.clear(),p.emit("Encoding mixed audio...","debug");for(let b=0;m.length>b;b++){const S=m[b];try{this.encoder.encodeAudioChunk(S),S.close(),b%10==0&&e.onProgress&&e.onProgress({percentage:Math.floor((b+1)/m.length*100),samplesProcessed:b+1,totalSamples:m.length,elapsedTimeMs:0,estimatedTimeRemainingMs:0})}catch(y){p.emit(`Failed to encode audio chunk ${b}: ${y instanceof Error?y.message:y+""}`,"error")}}const f=await this.encoder.flushAndCollect();return p.emit(`Audio encoding complete: ${f.length} chunks, first: timestamp=${((E=f[0])==null?void 0:E.timestamp)||0}ms, last: timestamp=${((F=f[f.length-1])==null?void 0:F.timestamp)||0}ms`,"debug"),f}extractAudioSpecificConfig(e){try{for(let t=0;e.length-3>t;t++)if(e[t]===5){let r=t+1,i=0,s=0;do{if(r>=e.length)break;s=e[r++],i=i<<7|127&s}while(128&s);if(i>=2&&5>=i&&e.length>=r+i)return e.slice(r,r+i).slice(0,2)}return}catch(t){return void p.emit("Failed to parse esds data: "+(t instanceof Error?t.message:t+""),"warn")}}async processTimelineAudio(e,t){const r=e.droppedAudio.filter(i=>i.audioFile instanceof File);if(r.length!==0){p.emit(`Loading ${r.length} audio file(s) from timeline...`,"debug");for(const i of r){const s=i.audioFile;try{const a=i.id;p.emit(`Loading audio file: ${i.fileName} (id: ${a})`,"debug");const o=s.type||void 0,n={trimStartMs:i.trimStartMs??0,durationMs:i.durationMs},d=await this.loadAudioFile(s,o,n);t.set(a,d),p.emit(`Successfully loaded audio: ${i.fileName} (${d.numberOfFrames} frames, ${d.sampleRate}Hz, ${d.numberOfChannels} ch)`,"debug")}catch(a){p.emit(`Failed to load audio file ${i.fileName}: ${a instanceof Error?a.message:a+""}`,"error")}}}}async loadAudioFile(e,t,r){const i=e.name.toLowerCase(),s=(t||e.type).toLowerCase();if(s==="audio/wav"||s==="audio/wave"||s==="audio/x-wav"||i.endsWith(".wav")){if(r&&(r.trimStartMs>0||r.durationMs>0&&e.size>1e3*r.durationMs))return await this.loadWAVFileRanged(e,r.trimStartMs,r.durationMs);const o=await e.arrayBuffer();return await this.loadWAVFile(o)}const a=await e.arrayBuffer();if(s==="audio/mpeg"||s==="audio/mp3"||i.endsWith(".mp3"))return await this.loadMP3File(a);if(s==="audio/mp4"||s==="audio/m4a"||s==="audio/x-m4a"||s==="audio/aac"||s==="audio/aacp"||i.endsWith(".m4a")||i.endsWith(".aac"))return await this.loadAACFile(a);if(s==="audio/opus"||s==="audio/ogg"||s==="audio/webm"||i.endsWith(".opus")||i.endsWith(".ogg")||i.endsWith(".webm"))return await this.loadOpusFile(a);throw Error(`Unsupported audio format: ${e.name}. Currently supported formats: MP3, M4A, AAC, WAV, Opus.
Best practices:
- WAV (PCM): Highest quality, no decoding, fastest processing (RECOMMENDED)
- Opus (.opus/.ogg): Excellent quality at low bitrates, great for voice (48kHz native)
- M4A/AAC: High quality, good compression, universal support
- MP3: Universal compatibility, moderate quality, legacy format`)}async loadMP3File(e){const t=Ct.parse(e),r=[];let i=0;const s=new AudioDecoder({output(x){i===0&&(i=x.sampleRate,x.sampleRate!==t.sampleRate&&p.emit(`MP3 decoder sample rate mismatch: expected ${t.sampleRate}Hz, got ${x.sampleRate}Hz`,"warn")),r.push(x)},error(x){p.emit("MP3 decode error: "+x.message,"error")}}),a={codec:"mp3",sampleRate:t.sampleRate,numberOfChannels:t.channels};if(!(await AudioDecoder.isConfigSupported(a)).supported)throw Error("MP3 codec not supported by browser");s.configure(a);const o=new Uint8Array(e);let n=0;10>o.length||o[0]!==73||o[1]!==68||o[2]!==51||(n=10+((127&o[6])<<21|(127&o[7])<<14|(127&o[8])<<7|127&o[9]));const d=o.slice(n),l=new EncodedAudioChunk({type:"key",timestamp:0,data:d});if(s.decode(l),await s.flush(),s.close(),r.length===0)throw Error("MP3 decoder produced no output");let c=0;for(const x of r)c+=x.numberOfFrames;const h=r[0].numberOfChannels,m=r[0].sampleRate,f=[];for(let x=0;h>x;x++)f.push(new Float32Array(c));let u=0;for(let x=0;r.length>x;x++){const k=r[x],$=k.numberOfFrames,M=k.format||"f32-planar";if(u+$>c){p.emit("Decoded chunk would overflow buffer, truncating","warn");break}let C=4;M.includes("s16")?C=2:M.includes("s32")&&(C=4);for(let P=0;h>P;P++)try{const T=new ArrayBuffer($*C);let I;if(k.copyTo(T,{planeIndex:P,frameOffset:0}),M.includes("s16")){const V=new Int16Array(T);I=new Float32Array($);for(let z=0;$>z;z++)I[z]=V[z]/32768}else if(M.includes("s32")){const V=new Int32Array(T);I=new Float32Array($);for(let z=0;$>z;z++)I[z]=V[z]/2147483648}else I=new Float32Array(T);f[P].set(I,u)}catch(T){p.emit(`Failed to copy audio chunk at offset ${u}: ${T instanceof Error?T.message:T+""}`,"error"),f[P].fill(0,u,u+$)}u+=$,k.close()}let v=0;for(let x=0;h>x;x++)for(let k=0;c>k;k++){const $=f[x][k];if(isFinite($))($>1||-1>$)&&(f[x][k]=Math.max(-1,Math.min(1,$)));else{v++;let M=0;k>0&&isFinite(f[x][k-1])&&(M=f[x][k-1],c-1>k&&isFinite(f[x][k+1])&&(M=(f[x][k-1]+f[x][k+1])/2)),f[x][k]=M}}v>0&&p.emit(`Fixed ${v} invalid (NaN/Infinity) values in decoded MP3 audio using interpolation`,"warn");let E=0;for(let x=0;c>x;x++){let k=!1;for(let $=0;h>$;$++)if(Math.abs(f[$][x])>1e-5){k=!0;break}if(k){E=x;break}}let F=f,b=c;if(E>0&&c>E){F=[],b=c-E;for(let x=0;h>x;x++){const k=f[x].slice(E);for(let $=0;k.length>$;$++){const M=k[$];isFinite(M)?(M>1||-1>M)&&(k[$]=Math.max(-1,Math.min(1,M))):k[$]=0}F.push(k)}}let S=0;const y=Math.min(1e4,b),g=Math.max(1,Math.floor(b/y));for(let x=0;y>x;x++)Math.abs(F[0][Math.min(x*g,b-1)])>1e-5&&S++;if(S===0)throw Error("MP3 decoder produced silent audio after trimming");return{t:!0,sampleRate:m,numberOfChannels:h,numberOfFrames:b,channelBuffers:F,close(){}}}async loadAACFile(e){try{const t=new AudioContext;let r;try{r=await t.decodeAudioData(e.slice(0))}catch(c){throw await t.close(),Error(`Unable to decode audio data. This may be due to: (1) Unsupported AAC profile/codec, (2) Corrupted file, (3) DRM-protected content. Browser error: ${c instanceof Error?c.message:c+""}. Try converting to WAV or MP3 format for best compatibility.`)}const i=r.sampleRate,s=r.numberOfChannels,a=r.length,o=[];for(let c=0;s>c;c++)o.push(r.getChannelData(c));let n=0;const d=Math.min(1e4,a),l=Math.max(1,Math.floor(a/d));for(let c=0;d>c;c++)Math.abs(o[0][Math.min(c*l,a-1)])>1e-5&&n++;if(n===0)throw await t.close(),Error("M4A file decoded to silent audio - all samples are zero");return await t.close(),{t:!0,sampleRate:i,numberOfChannels:s,numberOfFrames:a,channelBuffers:o,close(){}}}catch(t){const r="Failed to decode M4A file: "+(t instanceof Error?t.message:t+"");throw p.emit(r,"error"),Error(r)}}async loadWAVFile(e){const t=new Uint8Array(e),r=new DataView(e);if(String.fromCharCode(t[0],t[1],t[2],t[3])!=="RIFF")throw Error("Invalid WAV file: Missing RIFF header");if(String.fromCharCode(t[8],t[9],t[10],t[11])!=="WAVE")throw Error("Invalid WAV file: Missing WAVE identifier");let i=12,s=0,a=0,o=0,n=0;for(;t.length-8>i;){const f=String.fromCharCode(t[i],t[i+1],t[i+2],t[i+3]),u=r.getUint32(i+4,!0);if(f==="fmt "){if(s=r.getUint16(i+8,!0),a=r.getUint16(i+10,!0),o=r.getUint32(i+12,!0),n=r.getUint16(i+22,!0),s!==1)throw Error(`Unsupported WAV audio format: ${s} (only PCM format 1 is supported)`);i+=8+u;break}i+=8+u}if(o===0)throw Error("Invalid WAV file: fmt chunk not found");let d=0,l=0;for(;t.length-8>i;){const f=String.fromCharCode(t[i],t[i+1],t[i+2],t[i+3]),u=r.getUint32(i+4,!0);if(f==="data"){d=i+8,l=u;break}i+=8+u}if(l===0)throw Error("Invalid WAV file: data chunk not found");const c=n/8,h=Math.floor(l/c/a),m=[];for(let f=0;a>f;f++)m.push(new Float32Array(h));for(let f=0;h>f;f++)for(let u=0;a>u;u++){const v=d+(f*a+u)*c;let E=0;if(n===16)E=r.getInt16(v,!0)/32768;else if(n===24){let F=t[v+2]<<16|t[v+1]<<8|t[v];8388608&F&&(F|=-16777216),E=F/8388608}else{if(n!==32)throw Error("Unsupported bit depth: "+n);E=r.getFloat32(v,!0)}m[u][f]=Math.max(-1,Math.min(1,E))}return{t:!0,sampleRate:o,numberOfChannels:a,numberOfFrames:h,channelBuffers:m,close(){}}}async loadWAVFileRanged(e,t,r){const i=Math.min(e.size,65536),s=await e.slice(0,i).arrayBuffer(),a=new Uint8Array(s),o=new DataView(s);if(String.fromCharCode(a[0],a[1],a[2],a[3])!=="RIFF"||String.fromCharCode(a[8],a[9],a[10],a[11])!=="WAVE"){const P=await e.arrayBuffer();return await this.loadWAVFile(P)}let n=12,d=0,l=0,c=0,h=0,m=-1,f=-1;for(;a.length>=n+8;){const P=String.fromCharCode(a[n],a[n+1],a[n+2],a[n+3]),T=o.getUint32(n+4,!0);if(P==="fmt ")d=o.getUint16(n+8,!0),l=o.getUint16(n+10,!0),c=o.getUint32(n+12,!0),h=o.getUint16(n+22,!0),n+=8+T;else{if(P==="data"){m=n+8,f=T;break}n+=8+T}}if(c===0||d!==1||0>m||0>=f){const P=await e.arrayBuffer();return await this.loadWAVFile(P)}const u=h/8,v=l*u,E=Math.floor(f/v)/c*1e3,F=Math.max(0,Math.min(t,E)),b=Math.min(r>0?r:E-F,E-F),S=Math.floor(F/1e3*c),y=Math.max(0,Math.ceil(b/1e3*c)),g=m+S*v,x=g+y*v;p.emit(`Ranged WAV load: trimStart=${F.toFixed(2)}ms, duration=${b.toFixed(2)}ms, bytes=${x-g} (of ${f}), frames=${y}`,"debug");const k=await e.slice(g,x).arrayBuffer(),$=new Uint8Array(k),M=new DataView(k),C=[];for(let P=0;l>P;P++)C.push(new Float32Array(y));for(let P=0;y>P;P++)for(let T=0;l>T;T++){const I=(P*l+T)*u;let V=0;if(h===16)V=M.getInt16(I,!0)/32768;else if(h===24){let z=$[I+2]<<16|$[I+1]<<8|$[I];8388608&z&&(z|=-16777216),V=z/8388608}else{if(h!==32){const z=await e.arrayBuffer();return await this.loadWAVFile(z)}V=M.getFloat32(I,!0)}C[T][P]=Math.max(-1,Math.min(1,V))}return{t:!0,i:F,sampleRate:c,numberOfChannels:l,numberOfFrames:y,channelBuffers:C,close(){}}}async loadOpusFile(e){try{const t=new AudioContext,r=await t.decodeAudioData(e.slice(0)),i=r.sampleRate,s=r.numberOfChannels,a=r.length,o=[];for(let c=0;s>c;c++)o.push(r.getChannelData(c));let n=0;const d=Math.min(1e4,a),l=Math.max(1,Math.floor(a/d));for(let c=0;d>c;c++)Math.abs(o[0][Math.min(c*l,a-1)])>1e-5&&n++;if(n===0)throw Error("Opus/Ogg file decoded to silent audio - all samples are zero");return await t.close(),{t:!0,sampleRate:i,numberOfChannels:s,numberOfFrames:a,channelBuffers:o,close(){}}}catch(t){const r="Failed to decode Opus/Ogg file using Web Audio API: "+(t instanceof Error?t.message:t+"");throw p.emit(r,"error"),Error(r)}}getCodecDescription(){var e;return((e=this.encoder)==null?void 0:e.getCodecDescription())||null}getActualOutputCodec(){return this.actualOutputCodec}getAudioFormat(){return{sampleRate:this.actualOutputSampleRate,channels:this.actualOutputChannels,codec:this.actualOutputCodec}}async close(){this.decoder&&(await this.decoder.close(),this.decoder=null),this.encoder&&(await this.encoder.close(),this.encoder=null),this.mixer&&(this.mixer.clear(),this.mixer=null)}},Ei=class{static async extractAudioAsWAV(e){p.emit("Extracting audio from video...","log");const{demuxer:t,videoFileName:r}=e,i=await t.getDetails();if(!i.audioCodec)throw Error("Video file has no audio track");const s=t.getFile(),a=Math.ceil((i.audioSampleRate??48e3)*(i.audioChannels??2)*4*((i.duration??0)/1e3));if(s.size>15e8||a>5e8)throw Error(`Audio extraction skipped: source ${(s.size/1e9).toFixed(2)} GB, decoded PCM ~${(a/1e6).toFixed(0)} MB exceeds memory budget. Video will play without audio.`);p.emit(`Audio codec: ${i.audioCodec}, ${i.audioSampleRate}Hz, ${i.audioChannels} channels`,"log");const o=await s.arrayBuffer();p.emit("Decoding audio using Web Audio API...","log");const n=new AudioContext,d=await n.decodeAudioData(o),l=d.sampleRate,c=d.numberOfChannels,h=d.duration;p.emit(`Decoded ${d.length} samples (${h.toFixed(2)}s) at ${l}Hz, ${c} channels`,"log");const m=[];for(let E=0;c>E;E++)m.push(d.getChannelData(E));await n.close(),p.emit("Converting to WAV format...","log");const f=this.createWAVBlob(m,l),u=r.replace(/\.[^.]+$/,"")+"-audio.wav",v=new File([f],u,{type:"audio/wav"});return p.emit("Audio extraction complete: "+u,"log"),{file:v,duration:1e3*h,sampleRate:l,channels:c}}static createWAVBlob(e,t){const r=e.length,i=e[0].length,s=2*r,a=t*s,o=i*s,n=44+o,d=new ArrayBuffer(n),l=new DataView(d),c=new Uint8Array(d);let h=0;this.writeString(c,h,"RIFF"),h+=4,l.setUint32(h,n-8,!0),h+=4,this.writeString(c,h,"WAVE"),h+=4,this.writeString(c,h,"fmt "),h+=4,l.setUint32(h,16,!0),h+=4,l.setUint16(h,1,!0),h+=2,l.setUint16(h,r,!0),h+=2,l.setUint32(h,t,!0),h+=4,l.setUint32(h,a,!0),h+=4,l.setUint16(h,s,!0),h+=2,l.setUint16(h,16,!0),h+=2,this.writeString(c,h,"data"),h+=4,l.setUint32(h,o,!0),h+=4;for(let m=0;i>m;m++)for(let f=0;r>f;f++)l.setInt16(h,Math.round(32767*Math.max(-1,Math.min(1,e[f][m]))),!0),h+=2;return new Blob([d],{type:"audio/wav"})}static writeString(e,t,r){for(let i=0;r.length>i;i++)e[t+i]=r.charCodeAt(i)}},Ti=class{static needsSnapToKeyframe(e){return e.trimStartMs>0||e.maxDurationMs>e.durationMs}static async snapToKeyframes(e,t){const r=e.maxDurationMs;if(0>=r)throw Error("Video maxDurationMs required for keyframe snapping");let i=e.trimStartMs,s=e.durationMs,a=!1,o=!1,n=0,d=0;try{const c=i+s,h=Math.max(0,Math.min(i,c)-12e3),m=Math.max(i,c)+12e3,f=(await t.getVideoFrames({startTimestamp:h,endTimestamp:m,onlyKeyframes:!0})).map(v=>v.timestamp).sort((v,E)=>v-E);if(f.length===0)return p.emit("No keyframes found in video - skipping snap","warn"),{trimStartMs:i,durationMs:s,startSnapped:!1,endSnapped:!1,startDelta:0,endDelta:0};if(i>0){const v=f.filter(g=>i>=g).reverse()[0],E=f.find(g=>g>i),F=v!==void 0?i-v:1/0,b=E!==void 0?E-i:1/0;p.emit(`Start trim analysis: trimStart=${i.toFixed(2)}ms, prevKf=${(v==null?void 0:v.toFixed(2))||"none"} (delta=${F.toFixed(2)}ms), nextKf=${(E==null?void 0:E.toFixed(2))||"none"} (delta=${b.toFixed(2)}ms), totalKeyframes=${f.length}`,"debug");const S=F>b?E:v,y=Math.min(F,b);if(S!==void 0&&6e3>y){const g=i,x=S-i;i=S,s-=x,a=!0,n=y,p.emit(`Start trim snap ${g>S?"backward":"forward"}: ${g.toFixed(2)}ms → ${S.toFixed(2)}ms (delta: ${y.toFixed(2)}ms)`,"debug")}}const u=i+s;if(r>u){const v=f.filter(g=>u>=g).reverse()[0],E=f.find(g=>g>u),F=v!==void 0?u-v:1/0,b=E!==void 0?E-u:1/0,S=b>F?v:E,y=Math.min(F,b);S!==void 0&&6e3>y&&(s=S-i,o=!0,d=y,p.emit(`End trim snap ${u>S?"backward":"forward"}: ${u.toFixed(2)}ms → ${S.toFixed(2)}ms (delta: ${y.toFixed(2)}ms)`,"debug"))}}catch(l){p.emit("Keyframe snapping failed: "+(l instanceof Error?l.message:l+""),"error")}return{trimStartMs:i,durationMs:s,startSnapped:a,endSnapped:o,startDelta:n,endDelta:d}}},St=class{constructor(e,t=1920,r=1080,i){w(this,"config");w(this,"lines");w(this,"canvasWidth");w(this,"canvasHeight");w(this,"referenceHeight");w(this,"backgroundImage",null);w(this,"backgroundImageLoading",!1);w(this,"onBackgroundImageLoaded",null);this.config=e,this.canvasWidth=t,this.canvasHeight=r,this.referenceHeight=i??r,this.lines=e.text.split(`
`),this.lines.length===0&&(this.lines=[""]),e.backgroundImageFile&&this.loadBackgroundImageFromFile(e.backgroundImageFile)}setOnBackgroundImageLoaded(e){this.onBackgroundImageLoaded=e}loadBackgroundImageFromFile(e){if(this.backgroundImageLoading)return;this.backgroundImageLoading=!0;const t=URL.createObjectURL(e);typeof createImageBitmap<"u"?createImageBitmap(e).then(r=>{var i;this.backgroundImage=r,URL.revokeObjectURL(t),(i=this.onBackgroundImageLoaded)==null||i.call(this)}).catch(()=>{this.loadBackgroundImageViaElement(t)}):this.loadBackgroundImageViaElement(t)}loadBackgroundImageViaElement(e){const t=new Image;t.onload=()=>{var r;this.backgroundImage=t,(r=this.onBackgroundImageLoaded)==null||r.call(this)},t.src=e}async preloadBackgroundImage(){if(this.config.backgroundImageFile&&!this.backgroundImage)try{this.backgroundImage=await createImageBitmap(this.config.backgroundImageFile)}catch{}}renderFrame(e,t){const{backgroundColor:r,textColor:i,font:s,fontSize:a,animation:o,textAlign:n,bold:d,italic:l,strikethrough:c,shadowEnabled:h,shadowOffset:m,shadowColor:f}=this.config,u=this.canvasWidth,v=this.canvasHeight;e.globalAlpha=1,e.globalCompositeOperation="source-over",e.setTransform(1,0,0,1,0,0),e.shadowColor="transparent",e.shadowBlur=0,e.shadowOffsetX=0,e.shadowOffsetY=0,e.clearRect(0,0,e.canvas.width,e.canvas.height),this.backgroundImage?e.drawImage(this.backgroundImage,0,0,u,v):r==="transparent"?e.clearRect(0,0,u,v):(e.fillStyle=r,e.fillRect(0,0,u,v));const E=a??Math.round(.06*this.referenceHeight),F=this.referenceHeight!==v?Math.round(E*(v/this.referenceHeight)):E,b=1.6*F,S=d?"bold":"normal",y=l?"italic":"normal",g=_t()(s);if(e.font=`${y} ${S} ${F}px ${g}, sans-serif`,e.fillStyle=i,h){const M=m??3;e.shadowColor=f??"#000000",e.shadowBlur=2*M,e.shadowOffsetX=M,e.shadowOffsetY=M}else e.shadowColor="transparent",e.shadowBlur=0,e.shadowOffsetX=0,e.shadowOffsetY=0;const x=n??"center";let k;e.textAlign=x,e.textBaseline="middle",k=x==="left"?.05*u:x==="right"?.95*u:u/2;const $=Math.max(0,Math.min(1,t));o==="none"?this.renderStatic(e,k,u,v,b,F,c):o==="topDown"?this.renderTopDown(e,$,k,u,v,b,c):o==="bottomUp"?this.renderBottomUp(e,$,k,u,v,b,c):o==="fromLeft"?this.renderFromLeft(e,$,k,u,v,b,F,c):o==="fromRight"?this.renderFromRight(e,$,k,u,v,b,F,c):o==="perspectiveCrawl"?this.renderPerspectiveCrawl(e,$,u,v,b,F,c):o==="captionsTop"?this.renderCaptionsAtY(e,$,u,v,1.2*F,F,c):o==="captionsMiddle"?this.renderCaptionsAtY(e,$,u,v,v/2,F,c):o==="captionsBottom"&&this.renderCaptionsAtY(e,$,u,v,v-1.2*F,F,c)}renderStatic(e,t,r,i,s,a,o){const n=this.lines.length,d=(i-n*s)/2+s/2;for(let l=0;n>l;l++){const c=d+l*s;e.fillText(this.lines[l],t,c),o&&this.drawStrikethrough(e,this.lines[l],t,c,a)}}renderTopDown(e,t,r,i,s,a,o){const n=this.lines.length,d=this.config.fontSize??Math.round(.06*s),l=-a/2,c=t*Math.max(2*(n-1)+2*Math.ceil((s+a-l)/a),1);for(let h=0;n>h;h++){const m=2*h;if(m>c)continue;const f=(c-m)/2,u=Math.floor(f),v=l+(u+Math.min(1,f-u))*a;v>s+a||-a>v||(e.globalAlpha=Math.min(1,(c-m)/.5),e.fillText(this.lines[h],r,v),o&&this.drawStrikethrough(e,this.lines[h],r,v,d))}e.globalAlpha=1}renderBottomUp(e,t,r,i,s,a,o){const n=this.lines.length,d=this.config.fontSize??Math.round(.06*s),l=s+a/2,c=t*Math.max(2*(n-1)+2*Math.ceil((l+a)/a),1);for(let h=0;n>h;h++){const m=2*h;if(m>c)continue;const f=(c-m)/2,u=Math.floor(f),v=l-(u+Math.min(1,f-u))*a;v>s+a||-a>v||(e.globalAlpha=Math.min(1,(c-m)/.5),e.fillText(this.lines[h],r,v),o&&this.drawStrikethrough(e,this.lines[h],r,v,d))}e.globalAlpha=1}renderFromLeft(e,t,r,i,s,a,o,n){this.renderFromSide(e,t,r,i,s,a,o,n,"left")}renderFromRight(e,t,r,i,s,a,o,n){this.renderFromSide(e,t,r,i,s,a,o,n,"right")}renderFromSide(e,t,r,i,s,a,o,n,d){const l=this.lines.length;if(l===0)return;const c=s/2,h=i/2,m=1/l,f=Math.min(Math.floor(t/m),l-1),u=(t-f*m)/m,v=this.lines[f];if(v.trim()==="")return;let E,F;const b=d==="left"?.6*-i:.6*i;if(.2>u){const y=1-Math.pow(1-u/.2,3);F=b*(1-y),E=y}else .75>u?(F=0,E=1):(F=0,E=1-(u-.75)/.25);e.globalAlpha=Math.max(0,Math.min(1,E));const S=e.textAlign;e.textAlign="center",e.fillText(v,h+F,c),n&&this.drawStrikethrough(e,v,h+F,c,o),e.textAlign=S,e.globalAlpha=1}renderPerspectiveCrawl(e,t,r,i,s,a,o){const n=this.lines.length;if(n===0)return;const d=r/2,l=t*(n+6)*s,c=.15*i,h=1.1*i,m=h-c,f=e.textAlign;e.textAlign="center";for(let u=0;n>u;u++){const v=h+u*s-l;if(v>i+s||c-s>v)continue;const E=v-c,F=Math.max(0,Math.min(1,E/m)),b=Math.pow(F,.8);if(.01>b)continue;e.globalAlpha=b;const S=a*F;if(2>S)continue;e.font=`${this.config.italic?"italic":"normal"} ${this.config.bold?"bold":"normal"} ${S}px ${this.config.font}, sans-serif`;const y=c+.5*E+s*F*.5;e.fillText(this.lines[u],d,y),o&&this.drawStrikethrough(e,this.lines[u],d,y,S)}e.globalAlpha=1,e.textAlign=f,e.font=`${this.config.italic?"italic":"normal"} ${this.config.bold?"bold":"normal"} ${a}px ${this.config.font}, sans-serif`}renderCaptionsAtY(e,t,r,i,s,a,o){if(this.lines.length===0)return;const n=this.lines.map(f=>f.trim()===""?"      ":f).join("   ");if(n.trim()==="")return;const d=e.measureText(n).width,l=r+d,c=this.isRTLText(n),h=Math.round(c?t*l-d:r-t*l),m=e.textAlign;e.textAlign="left",e.fillText(n,h,s),o&&this.drawStrikethrough(e,n,h,s,a),e.textAlign=m}isRTLText(e){return/[\u0591-\u07FF\u200F\u202B\u202E\uFB1D-\uFDFD\uFE70-\uFEFC]/.test(e)}drawStrikethrough(e,t,r,i,s){const a=e.measureText(t),o=Math.max(1,.05*s);let n;e.save(),e.strokeStyle=this.config.textColor,e.lineWidth=o,n=e.textAlign==="center"?r-a.width/2:e.textAlign==="right"?r-a.width:r,e.beginPath(),e.moveTo(n,i),e.lineTo(n+a.width,i),e.stroke(),e.restore()}renderFrameAtTime(e,t,r){this.renderFrame(e,r>0?t/r:0)}generateThumbnail(e,t,r=.5){const i=document.createElement("canvas");i.width=e,i.height=t;const s=i.getContext("2d");if(!s)return"";const a=this.canvasWidth,o=this.canvasHeight;return this.canvasWidth=e,this.canvasHeight=t,this.renderFrame(s,r),this.canvasWidth=a,this.canvasHeight=o,i.toDataURL("image/jpeg",.8)}},Pi=class{constructor(e,t){w(this,"muxer");w(this,"options");w(this,"demuxerCache",new Map);w(this,"audioProcessor",null);w(this,"frameProcessor",null);w(this,"decoderEngines",new Map);w(this,"overlayDecoderEngines",new Map);w(this,"overlayDecoderServices",new Map);w(this,"currentSegmentIndex",0);this.muxer=e,this.options=t}computeBaseGuidSet(){const e=this.options.videoSegments.filter(i=>!i.isTitle&&i.isOverlayFullscreen!==!1).slice().sort((i,s)=>i.startTimeMs!==s.startTimeMs?i.startTimeMs-s.startTimeMs:i.zIndex-s.zIndex),t=new Set;let r=-1/0;for(const i of e)r>i.startTimeMs||(t.add(i.videoGuid),r=i.startTimeMs+i.durationMs);return t}isOverlaySegment(e){return!(e.isTitle||e.isOverlayFullscreen!==!1&&this.computeBaseGuidSet().has(e.videoGuid))}isBaseSegment(e){return!this.isOverlaySegment(e)}getOverlaySegmentsInRange(e,t){return this.options.videoSegments.filter(r=>this.isOverlaySegment(r)&&t>r.startTimeMs&&r.startTimeMs+r.durationMs>e).sort((r,i)=>r.zIndex-i.zIndex)}getOverlayEndTimestamps(e){const t=e.startTimeMs+e.durationMs,r=this.getOverlaySegmentsInRange(e.startTimeMs,t).filter(a=>a.videoGuid!==e.videoGuid),i=this.options.videoSegments.filter(a=>a.isTitle&&t>a.startTimeMs&&a.startTimeMs+a.durationMs>e.startTimeMs),s=[];for(const a of[...r,...i]){const o=a.startTimeMs+a.durationMs;o>e.startTimeMs&&t>o&&s.push(o)}return s}async createVideoOverlayProvider(e){var o,n;const t=e.startTimeMs+e.durationMs,r=this.getOverlaySegmentsInRange(e.startTimeMs,t).filter(d=>d.videoGuid!==e.videoGuid),i=this.options.videoSegments.filter(d=>d.isTitle&&t>d.startTimeMs&&d.startTimeMs+d.durationMs>e.startTimeMs);if(r.length===0&&i.length===0)return null;r.length>0&&p.emit(`Found ${r.length} overlay segment(s) for base segment ${e.videoGuid}`,"debug"),i.length>0&&p.emit(`Found ${i.length} title overlay(s) for base segment ${e.videoGuid}`,"debug");const s=new Map;for(const d of r){const l=`overlay-${d.videoSource.name}-${d.videoSource.size}`;let c=this.overlayDecoderEngines.get(l);if(!c){const S=await this.getDemuxerForSource(d.videoSource),y=await S.getDetails();c=new ht({videoSourceName:d.videoSource.name,videoSourceSize:d.videoSource.size,demuxer:S,videoCodec:y.videoCodec||"V_VP8",videoCodecPrivate:y.videoCodecPrivate,width:y.videoWidth||this.options.width,height:y.videoHeight||this.options.height}),await c.initialize(),this.overlayDecoderEngines.set(l,c)}const h=d.trimStartMs,m=d.trimStartMs+d.durationMs*(d.speed??1),f=c.getKeyframeTimestampBefore(h),u=Math.min(f,h);await c.seekToTimestamp(u);const v=[],E=c.getCurrentRawFrame(),F=c.getCurrentTimestamp();for(E&&F>=u&&m>F&&v.push(E);await c.moveNext()&&c.getCurrentTimestamp()<m;){const S=c.getCurrentRawFrame();S&&v.push(S)}if(p.emit(`Overlay ${d.videoGuid}: extracted ${v.length} raw frames (source ${h.toFixed(0)}ms - ${m.toFixed(0)}ms)`,"debug"),v.length===0)continue;let b=this.overlayDecoderServices.get(l);if(!b){const S=await this.getDemuxerForSource(d.videoSource),y=await S.getDetails(),g=y.videoCodec||"V_VP8",x=me(g,y.videoCodecPrivate);b=new je({matroskaId:g,webCodecsCodec:x,width:y.videoWidth||this.options.width,height:y.videoHeight||this.options.height,codecPrivate:y.videoCodecPrivate,codecType:S.codecType}),this.overlayDecoderServices.set(l,b)}try{const S=await b.decodeVideoFrames(v),y=new Map;for(const g of S)y.set(g.timestamp,g.bitmap);s.set(d.videoGuid,y),p.emit(`Overlay ${d.videoGuid}: batch decoded ${S.length} frames (timestamps ${(o=S[0])==null?void 0:o.timestamp.toFixed(0)}ms - ${(n=S[S.length-1])==null?void 0:n.timestamp.toFixed(0)}ms)`,"debug")}catch(S){p.emit(`Failed to batch decode overlay ${d.videoGuid}: ${S instanceof Error?S.message:S+""}`,"error")}}const a=new Map;for(const d of i){if(!d.titleConfig)continue;const l=new St(d.titleConfig,this.options.width,this.options.height);await l.preloadBackgroundImage(),a.set(d.videoGuid,{renderer:l,segment:d}),p.emit(`Title overlay ${d.videoGuid}: renderer ready (${d.startTimeMs.toFixed(0)}ms - ${(d.startTimeMs+d.durationMs).toFixed(0)}ms)`,"debug")}return async d=>{const l=[];for(const c of r){if(c.startTimeMs>d||d>=c.startTimeMs+c.durationMs)continue;const h=s.get(c.videoGuid);if(!h||h.size===0)continue;const m=c.trimStartMs+(d-c.startTimeMs)*(c.speed??1);let f=-1,u=1/0;for(const y of h.keys()){const g=Math.abs(y-m);u>g&&(u=g,f=y)}if(0>f||u>200)continue;const v=h.get(f);if(!v)continue;if(v.width===0||v.height===0){p.emit(`Overlay bitmap at ${f.toFixed(0)}ms is invalid (${v.width}x${v.height})`,"error");continue}const E=await createImageBitmap(v),F=this.computeBaseGuidSet(),b=this.options.videoSegments.some(y=>y.videoGuid!==c.videoGuid&&d>=y.startTimeMs&&y.startTimeMs+y.durationMs>d&&(F.has(y.videoGuid)||y.isTitle)),S=c.isOverlayFullscreen===!0||!b;l.push({bitmap:E,x:S?0:c.overlayX??25,y:S?0:c.overlayY??25,width:S?100:c.overlayWidth??50,height:S?100:c.overlayHeight??50,isFullscreen:S,filterCss:c.filterCss})}for(const[,{renderer:c,segment:h}]of a){if(h.startTimeMs>d||d>=h.startTimeMs+h.durationMs)continue;const m=d-h.startTimeMs,f=new OffscreenCanvas(this.options.width,this.options.height),u=f.getContext("2d");if(!u)continue;c.renderFrameAtTime(u,m,h.durationMs);const v=f.transferToImageBitmap();l.push({bitmap:v,x:0,y:0,width:100,height:100,isFullscreen:!0})}return l}}checkAborted(){var e;if((e=this.options.abortSignal)!=null&&e.aborted)throw new DOMException("Export cancelled","AbortError")}async getDemuxerForSource(e){const t=`${e.name}-${e.size}`;if(!this.demuxerCache.has(t)){const r=await(i=>{const s=i.name.toLowerCase(),a=i.type.toLowerCase();if(a.includes("mp4")||s.endsWith(".mp4")||s.endsWith(".m4v"))return new Qe(i);if(a.includes("quicktime")||a.includes("mov")||s.endsWith(".mov")||s.endsWith(".qt"))return new It(i);if(a.includes("webm")||s.endsWith(".webm"))return new Te(i);if(a.includes("matroska")||a.includes("mkv")||s.endsWith(".mkv")||s.endsWith(".mka")||s.endsWith(".mks"))return new Dt(i);if(a.includes("avi")||a.includes("msvideo")||s.endsWith(".avi"))throw Error(`AVI format is not currently supported.

AVI uses a different container format (RIFF) that requires a separate demuxer implementation.

Recommendation: Convert to MP4 using:
• HandBrake (free, cross-platform)
• FFmpeg: ffmpeg -i input.avi -c:v libx264 -c:a aac output.mp4
• Online converter: cloudconvert.com`);return new Te(i)})(e);this.demuxerCache.set(t,r)}return this.demuxerCache.get(t)}async getDecoderEngineForSource(e){const t=`${e.name}-${e.size}`;if(!this.decoderEngines.has(t)){const r=await this.getDemuxerForSource(e),i=await r.getDetails(),s=new ht({videoSourceName:e.name,videoSourceSize:e.size,demuxer:r,videoCodec:i.videoCodec||"V_VP8",videoCodecPrivate:i.videoCodecPrivate,width:i.videoWidth||this.options.width,height:i.videoHeight||this.options.height});await s.initialize(),this.decoderEngines.set(t,s)}return this.decoderEngines.get(t)}async snapSegmentToKeyframes(e){if(e.trimStartMs===0)return e;const t=await this.getDemuxerForSource(e.videoSource),r=await t.getDetails(),i={guid:e.videoGuid,type:"video",fileAssetGuid:"",startTimeMs:e.startTimeMs,durationMs:e.durationMs,trimStartMs:e.trimStartMs,maxDurationMs:r.duration,zIndex:e.zIndex,speed:e.speed??1},s=await Ti.snapToKeyframes(i,t);return{...e,trimStartMs:s.trimStartMs,durationMs:s.durationMs}}async canPassthrough(e,t){if(this.options.videoSegments.length!==1||e.isTitle)return!1;const r=e.startTimeMs+e.durationMs,i=(o,n)=>r>o&&o+(n===-1?e.durationMs:n)>e.startTimeMs;if(this.options.mediaItems.some(o=>o.type==="image"?i(o.startTimeMs,o.durationMs):!(o.type!=="video"&&o.type!=="title"||!o.items)&&o.items.some(n=>(n.type==="transition"||n.type==="frame")&&i(n.startTimeMs,n.durationMs)))||e.startTimeMs>0&&this.options.mediaItems.some(o=>o.type==="image"&&e.startTimeMs>o.startTimeMs&&o.startTimeMs+(o.durationMs===-1?e.durationMs:o.durationMs)>0)||e.filterCss||e.trimStartMs>0||(e.speed??1)!==1||e.isReversed)return!1;const s=await this.getDemuxerForSource(e.videoSource),a=await s.getDetails();return this.options.width===(a.videoWidth||0)&&this.options.height===(a.videoHeight||0)&&(!a.videoRotation||a.videoRotation===0)&&Re(a.videoCodec||"V_VP8")===Re(t||this.options.outputCodec)}async extractRawFramesForPassthrough(e){const t=await this.getDemuxerForSource(e.videoSource),r=e.trimStartMs+e.durationMs,i=await t.getVideoFrames({maxFrames:1/0,startTimestamp:e.trimStartMs,endTimestamp:r}),s=e.trimStartMs+e.durationMs;let a=0;const o=[];for(const l of i)if(a>=e.trimStartMs&&s>a&&o.push({frame:l,dts:a}),a+=l.duration||0,a>=s)break;if(p.emit(`Passthrough: Extracted ${o.length} raw frames (DTS filter, accDtsMs=${a.toFixed(1)}ms, segmentEnd=${s.toFixed(1)}ms)`,"debug"),o.length===0)return[];const n=o[0].frame.timestamp??0,d=s+1e4;return o.map(({frame:l,dts:c})=>{const h=l.timestamp-n,m=h>d?c-e.trimStartMs:h;return{...l,timestamp:m,trackNumber:1}})}async export(){var e,t,r,i,s,a;try{p.emit(`Starting export: ${this.options.videoSegments.length} video segments`,"debug");const o=this.detectOutputFormat();p.emit(`Output format: ${o.containerFormat}, codec: ${o.targetCodec}, reason: ${o.reason}`,"debug"),p.emit("Browser: "+navigator.userAgent,"debug");const n=this.options.videoSegments[0],d=this.options.videoSegments.find(M=>!M.isTitle);if(this.options.videoSegments.length===1&&d){const M=await this.getDemuxerForSource(d.videoSource),C=await M.getDetails(),P=(t=(e=n.videoSource.name.match(/\.([^.]+)$/))==null?void 0:e[1])==null?void 0:t.toLowerCase(),T=P==="webm"||P==="mkv",I=T&&o.containerFormat==="webm"||(P==="mp4"||P==="mov"||P==="qt")&&o.containerFormat==="mp4";if(C.videoCodec&&I){C.videoCodec==="V_MPEGH/ISO/HEVC"||C.videoCodec==="V_MPEG-H/ISO/HEVC"||Re(C.videoCodec)==="h265"?p.emit(`Single segment: H.265 source detected (${C.videoCodec}), keeping target H.264 (H.265 passthrough not playable in browser)`,"debug"):(o.targetCodec=C.videoCodec,p.emit(`Single segment: Detected actual source codec (${C.videoCodec}) for passthrough check`,"debug"));const V=C.videoCodec.startsWith("avc1")||C.videoCodec==="V_MPEG4/ISO/AVC",z=C.videoCodec==="V_MPEGH/ISO/HEVC"||C.videoCodec==="V_MPEG-H/ISO/HEVC";if((V||z)&&o.containerFormat==="webm"){const O=z?"H.265":"H.264";p.emit(`Single segment: ${O} codec detected in ${P} file. WebM cannot contain ${O} - forcing MP4 output`,"debug"),o.containerFormat="mp4",o.reason=`single ${P} with ${O} (WebM incompatible → MP4)`}}else I||p.emit(`Single segment: Container conversion (${T?"WebM":"MP4"}→${o.containerFormat}), keeping target codec ${o.targetCodec}`,"debug")}const l=!(!n||n.isTitle)&&await this.canPassthrough(n,o.targetCodec),c=!(await Kt()).licensed&&!l;c&&p.emit("Unlicensed mode: drawing text watermark on transcoded export","warn"),l||(o.targetCodec==="V_MPEGH/ISO/HEVC"||o.targetCodec==="V_MPEG-H/ISO/HEVC")&&(p.emit("H.265 source requires transcoding: H.265 encoding not supported, falling back to H.264 output","debug"),o.targetCodec="V_MPEG4/ISO/AVC",o.containerFormat="mp4");const h=this.options.audioTracks.length>0?85:100;if(!l){const M=this.options.videoSegments.find(P=>!P.isTitle),C=Math.max(5e5,Math.round(this.options.width*this.options.height/2073600*4e6));if(M){const P=await this.getDemuxerForSource(M.videoSource),T=await P.getDetails(),I=T.videoCodec||"V_VP8";for(let V=0;this.options.videoSegments.length>V;V++){const z=this.options.videoSegments[V];if(z.isTitle||z===M)continue;const O=await this.getDemuxerForSource(z.videoSource),L=(await O.getDetails()).videoCodec||"V_VP8";L!==I&&p.emit(`WARNING: Segment ${V+1} has different source codec (${L}) than segment 1 (${I}). Multi-codec export may produce incorrect output. Consider transcoding all sources to same codec first.`,"debug")}this.frameProcessor=new Mt({videoCodec:I,videoCodecPrivate:T.videoCodecPrivate,videoWidth:this.options.width,videoHeight:this.options.height,sourceWidth:T.videoWidth||this.options.width,sourceHeight:T.videoHeight||this.options.height,sourceRotation:T.videoRotation||0,frameRate:T.videoFrameRate||30,bitrate:C,quality:"quality",needsSnapToKeyFrame:!0,demuxer:P,targetCodec:o.targetCodec})}else p.emit("No video segments found — creating encoder-only FrameProcessor for title/image content","debug"),this.frameProcessor=new Mt({videoCodec:o.targetCodec,videoWidth:this.options.width,videoHeight:this.options.height,sourceWidth:this.options.width,sourceHeight:this.options.height,sourceRotation:0,frameRate:30,bitrate:C,quality:"quality",needsSnapToKeyFrame:!1,targetCodec:o.targetCodec});await this.frameProcessor.initialize({mediaItems:this.options.mediaItems,videoDuration:this.calculateTotalDuration(),videoWidth:this.options.width,videoHeight:this.options.height,getFileForItem:this.options.getFileForItem,watermarkEnabled:!l&&(this.options.watermarkEnabled??!1),unlicensedWatermark:c,onProgress:P=>{var z,O;const T=this.options.videoSegments.length,I=h/T,V=Math.round(this.currentSegmentIndex*I+P.percentage*I/100);(O=(z=this.options).onProgress)==null||O.call(z,{percentage:V,currentSegment:this.currentSegmentIndex+1,totalSegments:T,frameProcessed:P.frameProcessed,totalFrames:P.totalFrames})}}),this.options.abortSignal&&(this.frameProcessor.abortSignal=this.options.abortSignal)}let m=!1;l&&await this.getDemuxerForSource(n.videoSource),p.emit("Initializing audio processor...","log"),await this.initializeAudioProcessor(o.targetCodec);const f=[];if(!l&&this.frameProcessor&&n&&n.startTimeMs>0&&this.options.mediaItems.some(M=>M.type==="image"&&n.startTimeMs>M.startTimeMs)){const M=this.options.videoSegments.find(T=>!T.isTitle);let C=30;M&&(C=(await(await this.getDemuxerForSource(M.videoSource)).getDetails()).videoFrameRate||30),this.frameProcessor.setTimestampOffset(0);const P=await this.generateGapFrames(0,n.startTimeMs,C);if(f.push(...P),p.emit(`Pre-gap: Generated ${P.length} black frames for 0ms - ${n.startTimeMs.toFixed(2)}ms`,"debug"),!m&&P.length>0){const T=this.frameProcessor.getEncoderCodec(),I=this.frameProcessor.getAvcCBox();I&&(p.emit(`Captured avcC from encoder after pre-gap frames (${T}, ${I.byteLength} bytes)`,"debug"),this.muxer.setVideoCodec(T,I),m=!0)}}if(this.options.videoSegments.length===0&&this.frameProcessor){const M=this.calculateTotalDuration();if(M>0){p.emit(`No video segments — generating ${M.toFixed(0)}ms of frames for overlay content`,"debug"),this.frameProcessor.setTimestampOffset(0);const C=this.options.audioTracks.length>0?85:100,P=await this.generateGapFrames(0,M,30,T=>{var I,V;(V=(I=this.options).onProgress)==null||V.call(I,{percentage:Math.round(T*C/100),currentSegment:1,totalSegments:1,frameProcessed:Math.round(T/100*(M/(1e3/30))),totalFrames:Math.ceil(M/(1e3/30))})});if(f.push(...P),!m&&P.length>0){const T=this.frameProcessor.getEncoderCodec(),I=this.frameProcessor.getAvcCBox();I&&(this.muxer.setVideoCodec(T,I),m=!0)}}}let u=null;const v=[];for(const M of this.options.videoSegments){if(this.isBaseSegment(M)||M.isTitle){v.push(M);continue}const C=M.startTimeMs,P=M.startTimeMs+M.durationMs,T=this.options.videoSegments.filter(O=>!O.isTitle&&this.isBaseSegment(O)&&P>O.startTimeMs&&O.startTimeMs+O.durationMs>C).sort((O,L)=>O.startTimeMs-L.startTimeMs),I=[];let V=C;for(const O of T){const L=Math.max(O.startTimeMs,C),G=Math.min(O.startTimeMs+O.durationMs,P);L>V&&I.push({start:V,end:L}),V=Math.max(V,G)}if(P>V&&I.push({start:V,end:P}),I.length===0){p.emit(`Skipping overlay ${M.videoSource.name} (entirely covered by base)`,"debug");continue}const z=M.speed??1;for(const O of I){const L=O.start-C;v.push({...M,startTimeMs:O.start,trimStartMs:M.trimStartMs+L*z,durationMs:O.end-O.start})}}v.sort((M,C)=>M.startTimeMs-C.startTimeMs);for(let M=0;v.length>M;M++){this.checkAborted();let C=v[M];const P=!this.isBaseSegment(C)&&!C.isTitle,T=C.startTimeMs,I=P?C.startTimeMs:-1,V=P?C.startTimeMs+C.durationMs:-1;if(this.currentSegmentIndex=M,p.emit(`Processing segment ${M+1}/${v.length}: ${C.isTitle?"Title":C.videoSource.name}`,"log"),p.emit(`  Timeline: startTime=${C.startTimeMs.toFixed(2)}ms, duration=${C.durationMs.toFixed(2)}ms`,"debug"),p.emit(`  Source: trimStartMs=${C.trimStartMs.toFixed(2)}ms, endMs=${(C.trimStartMs+C.durationMs*(C.speed??1)).toFixed(2)}ms, speed=${C.speed??1}`,"debug"),C.isTitle){const L=C.startTimeMs,G=C.startTimeMs+C.durationMs;let j=G,Y=L;for(const H of this.options.videoSegments){if(H.isTitle)continue;const N=H.startTimeMs,W=H.startTimeMs+H.durationMs;G>N&&W>L&&(j=Math.min(j,Math.max(N,L)),Y=Math.max(Y,Math.min(W,G)))}if(L>=j&&Y>=G){p.emit(`Skipping title segment ${M+1}: fully covered by video (${L.toFixed(0)}ms - ${G.toFixed(0)}ms)`,"debug");continue}if(Y>L&&G>Y){const H=Y;p.emit(`Title segment ${M+1}: video covers up to ${Y.toFixed(0)}ms, rendering ${H.toFixed(0)}ms - ${G.toFixed(0)}ms`,"debug"),C={...C,startTimeMs:H,durationMs:G-H,originalTitleStartMs:L,originalTitleDurationMs:G-L}}else j>L&&G>j&&(p.emit(`Title segment ${M+1}: video starts at ${j.toFixed(0)}ms, rendering ${L.toFixed(0)}ms - ${j.toFixed(0)}ms`,"debug"),C={...C,durationMs:j-L});p.emit("Title segment: Generating rendered frames","debug");let q=30;const B=this.options.videoSegments.find(H=>!H.isTitle);B&&(q=(await(await this.getDemuxerForSource(B.videoSource)).getDetails()).videoFrameRate||30),this.frameProcessor.setTimestampOffset(C.startTimeMs);const A=this.options.audioTracks.length>0?85:100,D=this.options.videoSegments.length,R=await this.generateTitleFrames(C,q,H=>{var K,Q;const N=A/D,W=Math.round(M*N+H*N/100);(Q=(K=this.options).onProgress)==null||Q.call(K,{percentage:W,currentSegment:M+1,totalSegments:D,frameProcessed:0,totalFrames:0})});if(f.push(...R),!m&&R.length>0){const H=this.frameProcessor.getEncoderCodec(),N=this.frameProcessor.getAvcCBox();N&&(p.emit(`Captured avcC from encoder after title frames (${H}, ${N.byteLength} bytes)`,"debug"),this.muxer.setVideoCodec(H,N),m=!0)}}else if(l){p.emit("Passthrough mode: Extracting raw frames (no transcoding)","debug");const L=await this.extractRawFramesForPassthrough(C);f.push(...L),p.emit(`Passthrough extracted ${L.length} frames`,"debug")}else{const L=C.trimStartMs,G=C.durationMs;if(P){const U=(await this.getDecoderEngineForSource(C.videoSource)).getKeyframeTimestampBefore(C.trimStartMs);if(C.trimStartMs>U){const _=C.trimStartMs-U,X=_/(C.speed??1);p.emit(`  Clipped overlay: extending trimStart from ${C.trimStartMs.toFixed(2)}ms back to keyframe at ${U.toFixed(2)}ms (+${_.toFixed(2)}ms for decoder)`,"debug"),C={...C,trimStartMs:U,startTimeMs:C.startTimeMs-X,durationMs:C.durationMs+X}}}else C=await this.snapSegmentToKeyframes(C);const j=C.trimStartMs-L,Y=C.durationMs-G;j===0&&Y===0||p.emit(`  Video snap deltas: trim ${j.toFixed(2)}ms, duration ${Y.toFixed(2)}ms`,"debug");for(const U of this.options.audioTracks)if(U.isVideoAudio&&500>Math.abs(U.startTimeMs-T)&&200>Math.abs(U.trimStartMs-L)){const _=U.trimStartMs,X=U.durationMs,se=U.startTimeMs;U.trimStartMs+=j,U.durationMs+=Y,U.startTimeMs=T,p.emit(`  Adjusted audio '${U.fileName}': startTime ${se.toFixed(2)}ms → ${U.startTimeMs.toFixed(2)}ms, trim ${_.toFixed(2)}ms → ${U.trimStartMs.toFixed(2)}ms, duration ${X.toFixed(2)}ms → ${U.durationMs.toFixed(2)}ms`,"debug");break}const q=await this.getDemuxerForSource(C.videoSource),B=await q.getDetails(),A=B.videoCodec||"V_VP8",D=A.toLowerCase().includes("avc")||A.toLowerCase().includes("hevc"),R=`${C.videoSource.name}-${C.videoSource.size}`;u!==R&&(u!==null&&(p.emit(`Source changed from ${u} to ${R} - reinitializing decoder`,"debug"),await this.frameProcessor.reinitializeDecoder(A,B.videoCodecPrivate,q)),u=R);const H=B.tracks.find(U=>U.type==="video"),N=1e3/((H==null?void 0:H.videoFrameRate)||25),W=[],K=C.speed??1,Q=C.trimStartMs+C.durationMs*K,ie=await this.getDecoderEngineForSource(C.videoSource);let ee=C.trimStartMs;if(!P&&C.trimStartMs>0){const U=ie.getKeyframeTimestampBefore(C.trimStartMs);ee>U&&(p.emit(`  Seek-target keyframe realign: ${ee.toFixed(2)}ms → ${U.toFixed(2)}ms`,"debug"),ee=U)}await ie.seekToTimestamp(ee);const re=ie.getCurrentRawFrame(),pe=ie.getCurrentTimestamp();for(re&&!re.isKeyFrame&&p.emit(`  WARNING: First frame at ${pe.toFixed(2)}ms is NOT a keyframe (seek target ${ee.toFixed(2)}ms). Decoder may produce pixelation.`,"warn"),re&&pe>=ee&&Q>pe&&W.push(re);await ie.moveNext()&&ie.getCurrentTimestamp()<Q;){const U=ie.getCurrentRawFrame();U&&W.push(U)}const be=W.map((U,_)=>{const X=C.startTimeMs+(U.timestamp-C.trimStartMs)/K;let se=N/K;if(!D&&W.length-1>_){const ue=W[_+1].timestamp-U.timestamp;ue>0&&(se=ue/K)}return{...U,timestamp:X,originalTimestamp:U.timestamp,duration:se}});if(be.length>0){const U=be[0],_=be[be.length-1];p.emit(`  Frame timestamps transformed: source [${U.originalTimestamp.toFixed(2)}ms - ${_.originalTimestamp.toFixed(2)}ms] -> timeline [${U.timestamp.toFixed(2)}ms - ${_.timestamp.toFixed(2)}ms]`,"debug")}if(!this.frameProcessor)throw Error("FrameProcessor not initialized");this.frameProcessor.setCurrentSegmentGuid(C.videoGuid),this.frameProcessor.setCurrentFilterCss(C.filterCss??""),this.frameProcessor.setReversed(C.isReversed??!1);const Ot=await this.createVideoOverlayProvider(C);this.frameProcessor.setVideoOverlayProvider(Ot),this.frameProcessor.setVideoOverlayEndTimestamps(this.getOverlayEndTimestamps(C)),P&&I>=0&&this.frameProcessor.setExplicitTranscodeTimestampOffset(I);const Je=await this.frameProcessor.processFrames(be,!0);this.checkAborted(),this.frameProcessor.setVideoOverlayProvider(null),this.frameProcessor.setVideoOverlayEndTimestamps([]),this.frameProcessor.setExplicitTranscodeTimestampOffset(null);const ge=Je.frames,et=Je.timestampOffset;if(!m){const U=this.frameProcessor.getEncoderCodec(),_=this.frameProcessor.getAvcCBox();_&&(p.emit(`Captured avcC from shared encoder after segment 1 (${U}, ${_.byteLength} bytes)`,"debug"),this.muxer.setVideoCodec(U,_),m=!0)}const ye=et-C.startTimeMs;if(ye>16){p.emit(`  GOP windowing: first keyframe at ${et.toFixed(2)}ms (${ye>0?"+":""}${ye.toFixed(2)}ms from intended ${C.startTimeMs.toFixed(2)}ms)`,"debug");for(const U of this.options.audioTracks)if(U.isVideoAudio&&500>Math.abs(U.startTimeMs-T)){const _=U.trimStartMs,X=U.startTimeMs;U.trimStartMs+=ye,U.startTimeMs+=ye,p.emit(`  GOP windowing audio adjustment '${U.fileName}': startTime ${X.toFixed(2)}ms → ${U.startTimeMs.toFixed(2)}ms, trim ${_.toFixed(2)}ms → ${U.trimStartMs.toFixed(2)}ms`,"debug");break}}let Me=1/0;const zt=T+G;for(let U=M+1;v.length>U;U++){const _=v[U];if(this.isBaseSegment(_)&&(!_.isTitle||_.startTimeMs>=zt)){Me=_.startTimeMs;break}}0>V||(Me=Math.min(Me,V));let tt=-1/0;0>I||(tt=I);let we=0;for(let U=0;ge.length>U;U++){const _=ge[U],X={..._,timestamp:T+_.timestamp,trackNumber:1};tt>X.timestamp?we++:Me>X.timestamp?(3>U&&p.emit(`  Frame ${U}: encodedFrame.ts=${_.timestamp.toFixed(2)}ms, originalStartTimeMs=${T.toFixed(2)}ms, final=${X.timestamp.toFixed(2)}ms`,"debug"),f.push(X)):we++}if(we>0&&p.emit(`  Clipped ${we} frames that overlapped with next segment (clip at ${Me.toFixed(2)}ms)`,"debug"),ge.length>0){const U=ge[ge.length-1],_=U.timestamp+(U.duration||0);if(p.emit(`Segment ${M+1} complete: ${ge.length-we} frames, duration: ${_.toFixed(2)}ms, timeline position: ${T.toFixed(2)}ms`,"debug"),v.length-1>M){const X=v[M+1],se=T+_,ue=X.startTimeMs-se;if(p.emit(`  Checking for gap: currentSegmentEnd=${se.toFixed(2)}ms, nextSegment.startTimeMs=${X.startTimeMs.toFixed(2)}ms, gap=${ue.toFixed(2)}ms`,"debug"),ue>0)if(this.options.mediaItems.some(J=>J.type==="image"&&X.startTimeMs>J.startTimeMs&&J.startTimeMs+J.durationMs>se)&&this.frameProcessor){let J=30;if(C.isTitle){const Oe=this.options.videoSegments.find(st=>!st.isTitle);Oe&&(J=(await(await this.getDemuxerForSource(Oe.videoSource)).getDetails()).videoFrameRate||30)}else J=(await(await this.getDemuxerForSource(C.videoSource)).getDetails()).videoFrameRate||30;this.frameProcessor.setTimestampOffset(se);const rt=await this.generateGapFrames(se,X.startTimeMs,J);f.push(...rt),p.emit(`  Gap with overlays: generated ${rt.length} black frames for ${se.toFixed(2)}ms - ${X.startTimeMs.toFixed(2)}ms`,"debug")}else{const J=f[f.length-1];p.emit(`  BEFORE extension - lastFrame: timestamp=${J.timestamp.toFixed(2)}ms, duration=${(J.duration||0).toFixed(2)}ms`,"debug"),J.duration=(J.duration||0)+ue,p.emit(`  AFTER extension - lastFrame: timestamp=${J.timestamp.toFixed(2)}ms, duration=${J.duration.toFixed(2)}ms (extended by ${ue.toFixed(2)}ms)`,"debug")}else p.emit(`  No gap detected (gapSize=${ue.toFixed(2)}ms)`,"debug")}}const it=ge.length-we;p.emit(`Segment ${M+1} complete: added ${it} frames to allFrames (indices ${f.length-it} to ${f.length-1})`,"debug")}const z=`${C.videoSource.name}-${C.videoSource.size}`;let O=!1;for(let L=M+1;v.length>L;L++){const G=v[L];if(`${G.videoSource.name}-${G.videoSource.size}`===z){O=!0;break}}!O&&this.decoderEngines.has(z)&&(await this.decoderEngines.get(z).close(),this.decoderEngines.delete(z),p.emit(`Closed FrameDecoderManager for ${C.videoSource.name} (no more segments from this source)`,"debug"))}l||f.sort((M,C)=>M.timestamp-C.timestamp);let E,F,b=0;if(f.length>0){const M=f[f.length-1];b=M.timestamp+(M.duration||0)}if(f.length>0){let M=b;for(const T of this.options.mediaItems){if(T.type==="audio"||T.type==="video")continue;const I=T.startTimeMs+T.durationMs;I>M&&(M=I)}for(const T of this.options.audioTracks)if(T.startTimeMs!==void 0&&T.durationMs!==void 0){const I=T.startTimeMs+T.durationMs;I>M&&(M=I)}const C=this.calculateTotalDuration();M>1.1*C&&(p.emit(`Gap extension: clamping content end from ${M.toFixed(2)}ms to export timeline ${C.toFixed(2)}ms`,"debug"),M=Math.max(b,C));const P=M-b;if(P>0){if(!l&&this.frameProcessor&&this.options.mediaItems.some(T=>T.type==="image"&&M>T.startTimeMs&&T.startTimeMs+T.durationMs>b)){const T=this.options.videoSegments.find(z=>!z.isTitle);let I=30;T&&(I=(await(await this.getDemuxerForSource(T.videoSource)).getDetails()).videoFrameRate||30),this.frameProcessor.setTimestampOffset(b);const V=await this.generateGapFrames(b,M,I);f.push(...V),p.emit(`End-gap with overlays: generated ${V.length} black frames for ${b.toFixed(2)}ms - ${M.toFixed(2)}ms`,"debug")}else{const T=f[f.length-1];T.duration=(T.duration||0)+P,p.emit(`End-gap extension: video ends at ${b.toFixed(2)}ms, content extends to ${M.toFixed(2)}ms, extending last frame by ${P.toFixed(2)}ms`,"debug")}b=M}}if(l&&!m&&n){const M=await this.getDemuxerForSource(n.videoSource),C=await M.getDetails();E=C.videoCodec||"V_VP8",F=C.videoCodecPrivate,p.emit(`Passthrough: Using source codec (${E})`,"debug")}let S=[];if(this.audioProcessor){p.emit("Processing audio tracks...","log");const M=await this.processAudio(b);p.emit(`Audio processing complete: ${M.length} audio frames`,"debug");const C=this.audioProcessor.isPassthroughMode();if(C&&l?(S=(await(await this.getDemuxerForSource(n.videoSource)).getAudioFrames({maxFrames:1/0,endTimestamp:b})).filter(T=>b>T.timestamp).map(T=>({data:T.data,timestamp:T.timestamp,duration:T.duration||0,isKeyFrame:!0,trackNumber:2,compositionOffset:0})),p.emit(`Audio passthrough: Using ${S.length} frames (filtered to ${b.toFixed(0)}ms)`,"debug")):S=M,C){const P=this.audioProcessor.getSourceCodecInfo();if(P){let T=P.codec;T==="mp4a"||T.startsWith("mp4a.")?T="A_AAC":T==="opus"&&(T="A_OPUS"),p.emit(`Audio passthrough: Using source codec (${T}, ${P.sampleRate}Hz, ${P.channels}ch)`,"debug"),(i=(r=this.muxer).setAudioCodec)==null||i.call(r,T,P.codecPrivate,P.sampleRate,P.channels)}else p.emit("Warning: Audio passthrough mode but no source codec info available","warn")}else{const P=this.audioProcessor.getActualOutputCodec()||this.getAudioCodecForVideoCodec(o.targetCodec),T=this.audioProcessor.getCodecDescription();let I="A_OPUS";P==="aac"?I="A_AAC":P==="opus"&&(I="A_OPUS");const V=this.audioProcessor.getAudioFormat().sampleRate;p.emit(`Audio re-encoded: Using encoder codec (${I}, ${V}Hz, 2ch)${T?`, codecPrivate=${T.byteLength} bytes`:""}`,"debug"),(a=(s=this.muxer).setAudioCodec)==null||a.call(s,I,T||void 0,V,2)}}else p.emit("No audio processor - skipping audio","warn");const y=this.muxer,g=f.map(M=>({...M,trackNumber:1})),x=S.map(M=>({...M,trackNumber:2}));p.emit(`Muxing ${g.length} video frames + ${x.length} audio frames`,"debug");const k=[...g,...x];if(g.length>0){p.emit("Frames being passed to muxer - First 3 video frames:","debug");for(let M=0;Math.min(3,g.length)>M;M++){const C=g[M];p.emit(`  Frame ${M}: ts=${C.timestamp.toFixed(2)}ms, duration=${(C.duration||0).toFixed(2)}ms, size=${C.data.byteLength} bytes`,"debug")}p.emit("Frames being passed to muxer - Last 3 video frames:","debug");for(let M=Math.max(0,g.length-3);g.length>M;M++){const C=g[M];p.emit(`  Frame ${M}: ts=${C.timestamp.toFixed(2)}ms, duration=${(C.duration||0).toFixed(2)}ms, size=${C.data.byteLength} bytes`,"debug")}}if(x.length>0){p.emit("Audio frames being passed to muxer - First 5 audio frames:","debug");for(let M=0;Math.min(5,x.length)>M;M++){const C=x[M];p.emit(`  Audio ${M}: ts=${C.timestamp.toFixed(2)}ms, duration=${(C.duration||0).toFixed(2)}ms`,"debug")}}y.addFrames(k),E&&!m&&(this.muxer.setVideoCodec(E,F),m=!0),p.emit("Mixing audio and video...","log");const $=y.generateVideo();return p.emit(`Generating output video... (${Math.round($.size/1024/1024)} MB)`,"log"),$}finally{await this.close()}}detectOutputFormat(){return Xe(this.options.videoSegments,this.options.mediaItems)}async initializeAudioProcessor(e){const t=this.getAudioCodecForVideoCodec(e),r=[];for(const o of this.options.audioTracks)if(o.audioFile&&!o.isVideoAudio)try{const{sampleRate:n}=await We.detectActualSampleRate(o.audioFile);r.push(n)}catch(n){p.emit(`Failed to detect sample rate for ${o.fileName}: ${n}`,"warn"),r.push(48e3)}const i=this.demuxerCache.size>0?Array.from(this.demuxerCache.values())[0]:null;if(i)try{const o=await i.getDetails();o.audioSampleRate&&r.push(o.audioSampleRate)}catch{}const s=r.length>0?Math.max(...r):48e3,a=this.demuxerCache.size>0?Array.from(this.demuxerCache.values())[0]:null;if(a){const o=await a.getDetails(),n=o.tracks.find(d=>d.type==="audio");this.audioProcessor=new We({demuxer:a,sourceAudioCodec:n==null?void 0:n.codec,sourceAudioCodecPrivate:o.audioCodecPrivate,sourceAudioSampleRate:o.audioSampleRate,sourceAudioChannels:o.audioChannels,outputSampleRate:s,outputChannels:2,outputCodec:t,outputBitrate:192e3})}else this.audioProcessor=new We({outputSampleRate:s,outputChannels:2,outputCodec:t,outputBitrate:192e3})}getAudioCodecForVideoCodec(e){const t=e.toLowerCase();return t.includes("vp8")||t.includes("vp9")||t.includes("v_vp")?"opus":(t.includes("avc")||t.includes("h264")||t.includes("h.264")||t.includes("hevc"),"aac")}async processAudio(e){if(!this.audioProcessor)return[];const t=e>0?e:this.calculateTotalDuration();return p.emit(`Audio processing duration: ${t.toFixed(2)}ms (actual video duration after keyframe snapping)`,"debug"),await this.audioProcessor.initialize({mediaItems:this.options.mediaItems,droppedAudio:this.options.audioTracks,videoDurationMs:t,maxDurationMs:t,sourceAudioVolume:100,muteSourceAudio:!1}),p.emit(`[VideoExporter] About to call processAudio with ${this.options.audioTracks.length} audio tracks:`,"debug"),this.options.audioTracks.forEach((r,i)=>{p.emit(`  Track ${i}: startTimeMs=${r.startTimeMs.toFixed(2)}, trimStartMs=${r.trimStartMs.toFixed(2)}, durationMs=${r.durationMs.toFixed(2)}, isVideoAudio=${r.isVideoAudio}`,"debug")}),(await this.audioProcessor.processAudio({mediaItems:this.options.mediaItems,droppedAudio:this.options.audioTracks,videoDurationMs:t,maxDurationMs:t,sourceAudioVolume:100,muteSourceAudio:!1,onProgress:r=>{var s,a;const i=Math.round(85+15*r.percentage/100);(a=(s=this.options).onProgress)==null||a.call(s,{percentage:i,currentSegment:this.options.videoSegments.length,totalSegments:this.options.videoSegments.length,frameProcessed:r.samplesProcessed,totalFrames:r.totalSamples})}})).map(r=>({data:r.data,timestamp:r.timestamp/1e3,duration:r.duration/1e3,isKeyFrame:r.type==="key",trackNumber:2,compositionOffset:0}))}async generateGapFrames(e,t,r,i){if(!this.frameProcessor)throw Error("FrameProcessor not initialized for gap frame generation");const s=1e3/r,a=[];let o=e;p.emit(`Generating gap frames: ${e.toFixed(2)}ms - ${t.toFixed(2)}ms (${Math.ceil((t-e)/s)} frames at ${r}fps)`,"debug"),this.frameProcessor.setCurrentSegmentGuid(""),this.frameProcessor.setCurrentFilterCss("");let n=0;for(;t>o;){const d=n%(2*r)==0,l=Math.min(s,t-o),c=await this.frameProcessor.processBlackFrame(o,l,d);c.data.byteLength>0&&a.push({data:c.data,timestamp:o,duration:l,isKeyFrame:c.isKeyFrame,trackNumber:1}),o+=s,n++,i&&i(Math.min(100,(o-e)/(t-e)*100))}return p.emit(`Gap frames generated: ${a.length} frames`,"debug"),a}async generateTitleFrames(e,t,r){if(!this.frameProcessor)throw Error("FrameProcessor not initialized for title frame generation");if(!e.titleConfig)throw Error("Title segment missing titleConfig");const i=1e3/t,s=[],a=this.options.videoSegments.find(u=>!u.isTitle);let o=1080;if(a)try{const u=await this.getDemuxerForSource(a.videoSource),v=await u.getDetails(),E=v.videoRotation??0;o=v.videoDisplayHeight||(E===90||E===270?v.videoWidth||this.options.width:v.videoHeight||this.options.height)}catch{}const n=new St(e.titleConfig,this.options.width,this.options.height,o);await n.preloadBackgroundImage();const d=new OffscreenCanvas(this.options.width,this.options.height).getContext("2d");if(!d)throw Error("Failed to get canvas 2D context for title frame");this.frameProcessor.setCurrentSegmentGuid(""),this.frameProcessor.setCurrentFilterCss(""),await this.frameProcessor.resetEncoderForCleanGop();let l=0,c=e.startTimeMs;const h=e.startTimeMs+e.durationMs,m=e.originalTitleStartMs??e.startTimeMs,f=e.originalTitleDurationMs??e.durationMs;for(p.emit(`Generating title frames: ${e.startTimeMs.toFixed(2)}ms - ${h.toFixed(2)}ms (${Math.ceil(e.durationMs/i)} frames at ${t}fps)`,"debug");h>c;){this.checkAborted();const u=(c-m)/f,v=this.frameProcessor.getSegmentRevealScale(c);if(v!==void 0&&1>v&&v>=0){const S=new OffscreenCanvas(this.options.width,this.options.height),y=S.getContext("2d");if(!y)throw Error("Failed to get temp 2D context for title scale");if(n.renderFrame(y,u),d.fillStyle="#000000",d.fillRect(0,0,this.options.width,this.options.height),v>0){d.save();const g=this.options.width/2,x=this.options.height/2;d.translate(g,x),d.scale(v,v),d.translate(-g,-x),d.drawImage(S,0,0),d.restore()}}else n.renderFrame(d,u);const E=l%(2*t)==0,F=Math.min(i,h-c),b=await this.frameProcessor.processTitleFrame(d,c,F,E);b.data.byteLength>0&&s.push({data:b.data,timestamp:c,duration:F,isKeyFrame:b.isKeyFrame,trackNumber:1}),c+=i,l++,r&&r(Math.min(100,(c-e.startTimeMs)/e.durationMs*100))}return p.emit(`Title frames generated: ${s.length} frames`,"debug"),s}calculateTotalDuration(){const e=[0];for(const t of this.options.videoSegments)e.push(t.startTimeMs+t.durationMs);for(const t of this.options.audioTracks)t.startTimeMs!==void 0&&t.durationMs!==void 0&&e.push(t.startTimeMs+t.durationMs);for(const t of this.options.mediaItems)t.type!=="audio"&&t.type!=="video"&&e.push(t.startTimeMs+t.durationMs);return Math.max(...e)}async close(){this.demuxerCache.clear();for(const e of this.decoderEngines.values())await e.close();this.decoderEngines.clear();for(const e of this.overlayDecoderEngines.values())await e.close();this.overlayDecoderEngines.clear();for(const e of this.overlayDecoderServices.values())await e.close();this.overlayDecoderServices.clear(),this.audioProcessor&&await this.audioProcessor.close(),this.frameProcessor&&await this.frameProcessor.close()}},ki={BlackAndWhite:"grayscale(100%)",Sepia:"sepia(100%)",Brightness:"brightness(1.3)",Contrast:"contrast(1.5)",Saturate:"saturate(2.0)",Invert:"invert(100%)",HueRotate:"hue-rotate(180deg)",Vintage:"contrast(0.9) saturate(0.7) brightness(1.1) sepia(0.3)",CoolTone:"sepia(0.2) saturate(1.4) hue-rotate(180deg)",WarmTone:"sepia(0.3) saturate(1.3) brightness(1.05)",HighContrastBW:"grayscale(100%) contrast(1.6)",Dreamy:"blur(1px) brightness(1.15) saturate(1.3)"},$i={Red:330,Green:90,Blue:195},Ai=50,de=class Ye{constructor(t=""){w(this,"projectName");w(this,"assets");w(this,"media");w(this,"listeners");this.projectName=t,this.assets=[],this.media=[],this.listeners=new Set}subscribe(t){return this.listeners.add(t),()=>{this.listeners.delete(t)}}emit(t){for(const r of this.listeners)try{r(t)}catch{}}getAllAssets(){return[...this.assets]}getAsset(t){return this.assets.find(r=>r.guid===t)}getAssetForMediaItem(t){if(t.type!=="title")return this.assets.find(r=>r.guid===t.fileAssetGuid)}getVideoAsset(t){const r=this.assets.find(i=>i.guid===t);return(r==null?void 0:r.type)==="video"?r:void 0}getFileForMediaItem(t){var i;const r=this.findByGuid(t);if(r&&r.type!=="title")return(i=this.getAsset(r.fileAssetGuid))==null?void 0:i.file}getVideoDetails(t){const r=this.getVideoAsset(t);if(r)return ci(r)}addAsset(t){return t.guid||(t.guid=te()),this.assets.push(t),t.guid}removeAsset(t){this.assets=this.assets.filter(r=>r.guid!==t)}updateAsset(t,r){const i=this.assets.find(s=>s.guid===t);i&&Object.assign(i,r)}updateVideoAssetDetails(t,r){const i=this.getVideoAsset(t);if(!i)return;const s=ct(i.guid,i.fileName,i.fileSize,i.mimeType,r,i.file);i.tracks=s.tracks,i.details=s.details,i.codec=s.codec,i.maxDurationMs=s.maxDurationMs,i.size=s.size}getAll(){return[...this.media]}getVideoMedia(){return this.media.filter(t=>t.type==="video")}getAudioItems(){return this.media.filter(t=>t.type==="audio")}getImageItems(){return this.media.filter(t=>t.type==="image")}getTitleItems(){return this.media.filter(t=>t.type==="title")}findByGuid(t){return this.media.find(r=>r.guid===t)}findByGuidDeep(t){for(const r of this.media){if(r.guid===t)return r;if(r.type==="video"&&r.items){const i=r.items.find(s=>s.guid===t);if(i)return i}}}findByGroupId(t){return this.getVideoMedia().filter(r=>r.groupId===t)}findByFileName(t){const r=this.assets.find(i=>i.fileName===t);if(r)return this.media.find(i=>i.type!=="title"&&i.fileAssetGuid===r.guid)}filterMedia(t){return this.media.filter(t)}someMedia(t){return this.media.some(t)}countMedia(t){return this.media.filter(t).length}get mediaCount(){return this.media.length}forEachMedia(t){this.media.forEach(t)}getMediaItemFileName(t){if(t.type==="title")return t.titleConfig.text||"Title";const r=this.getAsset(t.fileAssetGuid);return(r==null?void 0:r.fileName)??""}updateMedia(t,r){const i=this.media.find(s=>s.guid===t);i&&(Object.assign(i,r),this.emit({kind:"media-updated",guid:t,fileName:this.getMediaItemFileName(i)}))}updateMediaDeep(t,r){const i=this.media.find(s=>s.guid===t);if(i)return Object.assign(i,r),void this.emit({kind:"media-updated",guid:t,fileName:this.getMediaItemFileName(i)});for(const s of this.media)if(s.type==="video"&&s.items){const a=s.items.find(o=>o.guid===t);if(a)return Object.assign(a,r),void this.emit({kind:"media-updated",guid:t,fileName:""})}}pushMedia(t){return this.media.push(t),this.emit({kind:"media-added",guid:t.guid,fileName:this.getMediaItemFileName(t)}),t.guid}removeFromTimeline(t){const r=this.media.find(i=>i.guid===t);r&&(this.media=this.media.filter(i=>i.guid!==t),this.emit({kind:"media-removed",guid:t,fileName:this.getMediaItemFileName(r)}))}removeWhere(t){const r=this.media.filter(t);this.media=this.media.filter(i=>!t(i));for(const i of r)this.emit({kind:"media-removed",guid:i.guid,fileName:this.getMediaItemFileName(i)})}computeAutoZIndex(t,r,i){const s=t+r;return i.some(a=>s>a.startTimeMs&&a.startTimeMs+a.durationMs>t)?Math.max(0,...i.map(a=>a.zIndex))+1:0}addVideoMedia(t,r,i,s,a,o,n){let d=this.assets.find(h=>h.fileName===t&&h.type==="video");d?o&&!d.file&&(d.file=o):(d=ct(te(),t,r,n??(o==null?void 0:o.type)??"video/mp4",a,o),this.assets.push(d));const l=te(),c=this.computeAutoZIndex(i,s,this.getVideoMedia());return this.media.push({guid:l,type:"video",fileAssetGuid:d.guid,startTimeMs:i,durationMs:s,maxDurationMs:s,trimStartMs:0,speed:1,zIndex:c,videoAudioVolume:100}),this.emit({kind:"media-added",guid:l,fileName:t}),l}addTitleMedia(t,r,i,s){const a=te(),o=this.media.filter(d=>d.type==="video"||d.type==="title"),n=this.computeAutoZIndex(r,i,o);return this.media.push({guid:a,type:"title",startTimeMs:r,durationMs:i,zIndex:n,titleConfig:s}),this.emit({kind:"media-added",guid:a,fileName:t}),a}addImageMedia(t,r,i,s,a,o,n,d,l,c,h,m){let f=this.assets.find(v=>v.fileName===t&&v.type==="image");if(f)f.file||(f.file=i);else{const v={guid:te(),fileName:t,fileSize:r,type:"image",mimeType:h??i.type??"image/png",size:{width:0,height:0},file:i};this.assets.push(v),f=v}const u=te();return this.media.push({guid:u,type:"image",fileAssetGuid:f.guid,startTimeMs:s,durationMs:a,zIndex:c,x:o,y:n,width:d,height:l,effectType:m}),this.emit({kind:"media-added",guid:u,fileName:t}),u}addAudioMedia(t,r,i,s,a,o,n,d,l,c,h){let m=this.assets.find(u=>u.fileName===t&&u.type==="audio");if(m)m.file||(m.file=i);else{const u={guid:te(),fileName:t,fileSize:r,type:"audio",mimeType:l??i.type??"audio/wav",size:{width:0,height:0},maxDurationMs:o,codec:"",file:i,prompt:h};this.assets.push(u),m=u}const f=te();return this.media.push({guid:f,type:"audio",fileAssetGuid:m.guid,startTimeMs:s,durationMs:a,maxDurationMs:o,trimStartMs:0,volume:n,zIndex:d,amplitude:c}),this.emit({kind:"media-added",guid:f,fileName:t}),f}attachVideoAudio(t,r){var s;const i=this.media.find(a=>a.type==="video"&&a.guid===t);return i?(s=i.items)!=null&&s.some(a=>a.type==="audio")?null:(i.items||(i.items=[]),i.items.push(r),r.guid):null}removeMedia(t,r=!1){const i=this.media.find(s=>s.guid===t);if(i){if(i.type==="video"&&i.items&&i.items.length>0)for(const a of i.items)this.emit({kind:"media-removed",guid:a.guid,fileName:""});const s=i.type!=="title"?i.fileAssetGuid:void 0;return this.media=this.media.filter(a=>a.guid!==t),this.emit({kind:"media-removed",guid:t,fileName:this.getMediaItemFileName(i)}),void(r&&s&&(this.media.some(a=>a.type!=="title"&&a.fileAssetGuid===s)||this.removeAsset(s)))}for(const s of this.getVideoMedia())if(s.items&&s.items.length>0&&s.items.find(a=>a.guid===t))return s.items=s.items.filter(a=>a.guid!==t),void this.emit({kind:"media-removed",guid:t,fileName:""})}findVideoAtTime(t){const r=this.getVideoMedia().filter(i=>t>=i.startTimeMs&&i.startTimeMs+i.durationMs>t);return r.length===0?null:r.reduce((i,s)=>s.zIndex>i.zIndex?s:i)}addTransition(t,r,i){const s=this.findVideoAtTime(r);if(!s)return null;let a;if(a=ri(t)?s.startTimeMs:Math.max(s.startTimeMs,s.startTimeMs+s.durationMs-5e3),s.items&&s.items.find(d=>d.type==="transition"&&d.transitionType===t))return null;const o=te(),n={guid:o,type:"transition",transitionType:t,startTimeMs:a,durationMs:i,zIndex:999999};return s.items||(s.items=[]),s.items.push(n),this.emit({kind:"media-added",guid:o,fileName:"Transition: "+t}),o}getAllTransitions(){const t=[];for(const r of this.getVideoMedia())if(r.items)for(const i of r.items)i.type==="transition"&&t.push({...i,parentVideoGuid:r.guid});for(const r of this.getTitleItems())if(r.items)for(const i of r.items)i.type==="transition"&&t.push({...i,parentVideoGuid:r.guid});return t}addFrame(t,r,i){const s=this.findVideoAtTime(r);if(!s)return null;const a=s.startTimeMs;if(s.items){const d=s.items.findIndex(l=>l.type==="frame");if(d!==-1){const l=te();return s.items[d]={guid:l,type:"frame",frameId:t,startTimeMs:a,durationMs:i,zIndex:999998},this.emit({kind:"media-added",guid:l,fileName:`Frame: ${t} (replaced)`}),l}}const o=te(),n={guid:o,type:"frame",frameId:t,startTimeMs:a,durationMs:i,zIndex:999998};return s.items||(s.items=[]),s.items.push(n),this.emit({kind:"media-added",guid:o,fileName:"Frame: "+t}),o}removeFrame(t){const r=this.media.find(s=>s.type==="video"&&s.guid===t);if(!r||!r.items)return;const i=r.items.filter(s=>s.type==="frame");r.items=r.items.filter(s=>s.type!=="frame");for(const s of i)this.emit({kind:"media-removed",guid:s.guid,fileName:""})}addBleep(t,r,i,s,a){const o=this.media.find(l=>l.guid===t);if(!o||o.type!=="video"&&o.type!=="audio")return null;const n=a??te(),d={guid:n,type:"bleep",bleepKind:r,startTimeMs:Math.max(0,i),durationMs:Math.max(50,s),zIndex:999990};return o.items||(o.items=[]),o.items.push(d),this.emit({kind:"media-added",guid:n,fileName:"Bleep: "+r}),n}removeBleep(t,r){const i=this.media.find(a=>a.guid===t);if(!i||i.type!=="video"&&i.type!=="audio"||!i.items)return;const s=i.items.length;i.items=i.items.filter(a=>!(a.type==="bleep"&&a.guid===r)),i.items.length!==s&&this.emit({kind:"media-removed",guid:r,fileName:""})}updateBleepDuration(t,r,i){const s=this.media.find(o=>o.guid===t);if(!s||s.type!=="video"&&s.type!=="audio"||!s.items)return;const a=s.items.find(o=>o.type==="bleep"&&o.guid===r);a&&(a.durationMs=Math.max(50,Math.min(3e4,i)))}getBleeps(t){const r=this.media.find(i=>i.guid===t);return!r||r.type!=="video"&&r.type!=="audio"?[]:r.items?r.items.filter(i=>i.type==="bleep"):[]}getAllBleeps(){const t=[];for(const r of this.media)if((r.type==="video"||r.type==="audio")&&r.items)for(const i of r.items)i.type==="bleep"&&t.push({...i,parentGuid:r.guid});return t}getAllFrames(){const t=[];for(const r of this.getVideoMedia())if(r.items)for(const i of r.items)i.type==="frame"&&t.push({...i,parentVideoGuid:r.guid});return t}clear(){const t=[...this.media];this.media=[],this.assets=[];for(const r of t)this.emit({kind:"media-removed",guid:r.guid,fileName:this.getMediaItemFileName(r)})}buildVideoSegmentsForExport(){const t=this.getVideoMedia().filter(i=>{const s=this.getAsset(i.fileAssetGuid);return(s==null?void 0:s.file)!==void 0}),r=this.getTitleItems();return[...t.map(i=>{const s=this.getAsset(i.fileAssetGuid);return{videoGuid:i.guid,startTimeMs:i.startTimeMs,trimStartMs:i.trimStartMs,durationMs:i.durationMs,videoSource:s.file,zIndex:i.zIndex,filterCss:oi(i.filters),speed:i.speed,isReversed:i.isReversed,overlayX:i.overlayX,overlayY:i.overlayY,overlayWidth:i.overlayWidth,overlayHeight:i.overlayHeight,isOverlayFullscreen:i.isOverlayFullscreen}}),...r.map(i=>({videoGuid:i.guid,startTimeMs:i.startTimeMs,trimStartMs:0,durationMs:i.durationMs,videoSource:new File([],""),zIndex:i.zIndex,filterCss:"",speed:1,isTitle:!0,titleConfig:i.titleConfig}))].sort((i,s)=>i.startTimeMs-s.startTimeMs)}buildAudioTracksForExport(){var r,i,s;const t=[];for(const a of this.getVideoMedia()){const o=(r=a.items)==null?void 0:r.find(n=>n.type==="audio");o&&t.push({id:o.guid,fileName:o.fileName,startTimeMs:o.startTimeMs,durationMs:Math.min(o.durationMs,a.durationMs),volume:o.volume??100,zIndex:o.zIndex,trimStartMs:o.trimStartMs,speed:a.speed,isVideoAudio:!0,isReversed:a.isReversed,amplitude:o.amplitude,maxDurationMs:o.maxDurationMs,audioFile:o.file,bleeps:(i=a.items)==null?void 0:i.filter(n=>n.type==="bleep")})}for(const a of this.getAudioItems()){const o=this.getAsset(a.fileAssetGuid);t.push({id:a.guid,fileName:(o==null?void 0:o.fileName)??"",startTimeMs:a.startTimeMs,durationMs:a.durationMs,volume:a.volume,zIndex:a.zIndex,trimStartMs:a.trimStartMs,speed:a.speed??1,isVideoAudio:a.isVideoAudio,amplitude:a.amplitude,maxDurationMs:a.maxDurationMs,audioFile:o==null?void 0:o.file,bleeps:(s=a.items)==null?void 0:s.filter(n=>n.type==="bleep")})}return t}toJSON(){const t=this.assets.map(i=>{const s={...i};if(delete s.file,s.type==="video"){const a=s;a.details=(o=>{const n={...o};return n.codecPrivate instanceof Uint8Array&&(n.codecPrivate64=xe(n.codecPrivate),delete n.codecPrivate),n.audioCodecPrivate instanceof Uint8Array&&(n.audioCodecPrivate64=xe(n.audioCodecPrivate),delete n.audioCodecPrivate),n.audioCodecState instanceof Uint8Array&&(n.audioCodecState64=xe(n.audioCodecState),delete n.audioCodecState),n})(a.details),a.tracks=a.tracks.map(ni)}return s}),r=this.media.map(i=>{const s={...i};return delete s.demuxer,delete s.file,delete s.cachedAllVideoFrames,s.type==="video"&&s.items&&(s.items=s.items.filter(a=>a.type!=="audio")),s.type==="title"&&s.titleConfig&&(s.titleConfig={...s.titleConfig},delete s.titleConfig.backgroundImageFile),s});return{projectName:this.projectName,assets:t,media:r}}static fromJSON(t){const r=new Ye(t.projectName);r.assets=(t.assets||[]).map(i=>({...i})),r.media=(t.media||[]).map(i=>({...i}));for(const i of r.assets)if(i.type==="video"){const s=i;di(s.details),li(s.tracks)}for(const i of r.media)i.type==="video"&&i.items&&(i.items=i.items.filter(s=>s.type!=="audio"));return r.emit({kind:"project-loaded"}),r}static async fromProjectFile(t){try{const r=await t.text(),i=JSON.parse(r);return Ye.fromJSON(i)}catch(r){throw Error("Failed to parse project file: "+(r instanceof Error?r.message:"Failed to load project file"))}}};function le(){const e=document.createElement("div");e.className="debug-panel",e.style.display="none";const t=document.createElement("div");t.className="debug-panel-header",t.textContent="Library debug log",e.appendChild(t);const r=document.createElement("div");r.className="debug-panel-list",e.appendChild(r);let i=null;function s(a,o){const n=document.createElement("div");n.className=`debug-line debug-${o}`;const d=new Date().toLocaleTimeString();n.textContent=`[${d}] ${o.toUpperCase()} — ${a}`,r.appendChild(n),r.scrollTop=r.scrollHeight}return{element:e,start(){this.clear(),e.style.display="flex",i=p.onMessage(a=>{s(a.text,a.type)})},stop(){i&&(i(),i=null)},clear(){r.innerHTML=""}}}function ae(){const e=document.createElement("div");e.className="status",e.style.display="none";const t=document.createElement("div");t.className="status-text",e.appendChild(t);const r=document.createElement("div");r.className="status-progress",r.style.display="none";const i=document.createElement("div");i.className="status-progress-fill",r.appendChild(i),e.appendChild(r);function s(){e.style.display="block",e.classList.remove("error")}return{element:e,setStatus(a){s(),t.textContent=a,r.style.display="none"},setProgress(a,o){s();const n=Math.max(0,Math.min(100,Math.round(a)));r.style.display="block",i.style.width=`${n}%`,t.textContent=o?`${o} — ${n}%`:`Exporting… ${n}%`},setError(a){e.style.display="block",e.classList.add("error"),t.textContent=a,r.style.display="none"},hide(){e.style.display="none",e.classList.remove("error"),r.style.display="none",i.style.width="0%",t.textContent=""}}}function Bt(e){const t=e.name.toLowerCase(),r=e.type.toLowerCase();return r.includes("mp4")||t.endsWith(".mp4")||t.endsWith(".m4v")?new Qe(e):r.includes("quicktime")||t.endsWith(".mov")||t.endsWith(".qt")?new It(e):r.includes("webm")||t.endsWith(".webm")?new Te(e):r.includes("matroska")||t.endsWith(".mkv")?new Dt(e):new Te(e)}async function fe(e){return Bt(e).getDetails()}const xt=new WeakMap;async function Di(e){let t=xt.get(e);t||(t=(async()=>{const r=Bt(e);if(!(await r.getDetails()).audioCodec)throw new Error("no-audio");const s=await Ei.extractAudioAsWAV({demuxer:r,videoFileName:e.name});return{file:s.file,durationMs:s.duration}})(),xt.set(e,t));try{return await t}catch(r){if(r.message==="no-audio")return null;throw r}}async function ne(e,t,r,i){const s=await Di(r);if(!s)return;const a={guid:crypto.randomUUID(),type:"audio",fileName:s.file.name,fileSize:s.file.size,startTimeMs:i.startTimeOnTimelineMs,durationMs:i.durationMs,trimStartMs:i.trimStartMs,maxDurationMs:s.durationMs,volume:100,zIndex:0,mimeType:"audio/wav",file:s.file};e.attachVideoAudio(t,a)}async function ce(e,t){const r=e.buildVideoSegmentsForExport(),i=e.buildAudioTracksForExport(),s=e.getAll();if(r.length===0)throw new Error("No video segments to export.");const a=e.getVideoMedia()[0],o=e.getAsset(a.fileAssetGuid),n=e.getVideoDetails(o.guid),d=n.videoWidth??1280,l=n.videoHeight??720,c=s.reduce((u,v)=>Math.max(u,v.startTimeMs+v.durationMs),0),h=Xe(r,s);let m;return h.containerFormat==="webm"?m=new hi({width:d,height:l,duration:c,videoCodec:h.targetCodec}):m=new mi({width:d,height:l,duration:c,videoCodec:h.targetCodec}),new Pi(m,{videoSegments:r,audioTracks:i,mediaItems:s,getFileForItem:u=>e.getFileForMediaItem(u.guid),width:d,height:l,outputCodec:h.targetCodec,onProgress:u=>{t==null||t({percentage:u.percentage,currentSegment:u.currentSegment,totalSegments:u.totalSegments})}}).export()}function oe(e,t){const r=URL.createObjectURL(e),i=document.createElement("a");i.href=r,i.download=t,document.body.appendChild(i),i.click(),document.body.removeChild(i),setTimeout(()=>URL.revokeObjectURL(r),1e3)}function Z(e){const t=Math.max(0,Math.floor(e/1e3)),r=Math.floor(t/60).toString().padStart(2,"0"),i=(t%60).toString().padStart(2,"0");return`${r}:${i}`}function he(e,t){const r=e.buildVideoSegmentsForExport(),s=Xe(r,e.getAll()).containerFormat==="webm"?"webm":"mp4";return`${t}.${s}`}function Ii(e){e.innerHTML=`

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
  `;const t=ae(),r=le();e.appendChild(t.element),e.appendChild(r.element);let i=null,s=null,a=0,o=0;const n=e.querySelector("#trim-file"),d=e.querySelector("#trim-meta"),l=e.querySelector("#trim-controls"),c=e.querySelector("#trim-start"),h=e.querySelector("#trim-end"),m=e.querySelector("#trim-start-val"),f=e.querySelector("#trim-end-val"),u=e.querySelector("#trim-export");function v(E){c.min="0",c.max=String(E),c.step="100",c.value="0",h.min="0",h.max=String(E),h.step="100",h.value=String(E),a=0,o=E,m.textContent=Z(a),f.textContent=Z(o)}n.addEventListener("change",async()=>{var F;const E=(F=n.files)==null?void 0:F[0];if(E){i=E,d.textContent=`Loading ${E.name}…`;try{s=await fe(E),d.textContent=`${E.name} — ${s.videoWidth}×${s.videoHeight}, ${Z(s.duration)}`,v(s.duration),l.style.display="flex",u.disabled=!1}catch(b){d.textContent=`Failed to read video: ${b.message}`,l.style.display="none",u.disabled=!0}}}),c.addEventListener("input",()=>{a=Number(c.value),a>=o&&(a=Math.max(0,o-100),c.value=String(a)),m.textContent=Z(a)}),h.addEventListener("input",()=>{o=Number(h.value),o<=a&&(o=Math.min(Number(h.max),a+100),h.value=String(o)),f.textContent=Z(o)}),u.addEventListener("click",async()=>{if(!(!i||!s)){u.disabled=!0,r.start(),t.setStatus("Building composition…");try{const E=new de("Trim sample"),F=o-a,b=E.addVideoMedia(i.name,i.size,0,F,s,i,i.type||"video/mp4");E.updateMedia(b,{trimStartMs:a,durationMs:F}),t.setStatus("Extracting source audio…"),await ne(E,b,i,{startTimeOnTimelineMs:0,trimStartMs:a,durationMs:F}),t.setProgress(0,"Exporting");const S=await ce(E,g=>t.setProgress(g.percentage,`Exporting segment ${g.currentSegment}/${g.totalSegments}`)),y=he(E,"trimmed");oe(S,y),t.setStatus(`Done. Saved ${y} (${(S.size/1024/1024).toFixed(2)} MB).`)}catch(E){t.setError(`Export failed: ${E.message}`)}finally{r.stop(),u.disabled=!1}}})}function Bi(e){e.innerHTML=`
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
  `;const t=ae(),r=le();e.appendChild(t.element),e.appendChild(r.element);let i=null,s=null,a=null;const o=e.querySelector("#ov-video"),n=e.querySelector("#ov-image"),d=e.querySelector("#ov-video-meta"),l=e.querySelector("#ov-image-meta"),c=e.querySelector("#ov-export");function h(){c.disabled=!(i&&s&&a)}o.addEventListener("change",async()=>{var f;const m=(f=o.files)==null?void 0:f[0];if(m){i=m,d.textContent=`Loading ${m.name}…`;try{s=await fe(m),d.textContent=`${m.name} — ${s.videoWidth}×${s.videoHeight}, ${Z(s.duration)}`}catch(u){d.textContent=`Failed to read video: ${u.message}`,i=null,s=null}h()}}),n.addEventListener("change",()=>{var f;const m=(f=n.files)==null?void 0:f[0];m?(a=m,l.textContent=`${m.name} (${(m.size/1024).toFixed(1)} KB)`):(a=null,l.textContent="No image loaded."),h()}),c.addEventListener("click",async()=>{if(!(!i||!s||!a)){c.disabled=!0,r.start(),t.setStatus("Building composition…");try{const m=new de("Overlay sample"),f=m.addVideoMedia(i.name,i.size,0,s.duration,s,i,i.type||"video/mp4");t.setStatus("Extracting source audio…"),await ne(m,f,i,{startTimeOnTimelineMs:0,trimStartMs:0,durationMs:s.duration});const u=Math.floor(s.duration/2),v=s.duration-u;m.addImageMedia(a.name,a.size,a,u,v,25,25,50,50,1,a.type||"image/png"),t.setProgress(0,"Exporting");const E=await ce(m,b=>t.setProgress(b.percentage,`Exporting segment ${b.currentSegment}/${b.totalSegments}`)),F=he(m,"overlay");oe(E,F),t.setStatus(`Done. Saved ${F} (${(E.size/1024/1024).toFixed(2)} MB).`)}catch(m){t.setError(`Export failed: ${m.message}`)}finally{r.stop(),c.disabled=!1}}})}const Ie=1e3,Ge=1e3,_e=25,Ke=20;function Li(e){e.innerHTML=`
    <p class="desc">
      Overlays the same video on top of itself in the top-left corner with
      a ${Ke}px margin, at ${_e}% of the base
      video's size. The overlay starts ${Ie/1e3}s in
      and ends ${Ge/1e3}s before the base video ends.
    </p>

    <div class="field">
      <label for="vov-video">Video file</label>
      <input type="file" id="vov-video" accept="video/*" />
      <div class="file-name" id="vov-video-meta">No file loaded.</div>
    </div>

    <button class="action" id="vov-export" disabled>Export with video overlay</button>
  `;const t=ae(),r=le();e.appendChild(t.element),e.appendChild(r.element);let i=null,s=null;const a=e.querySelector("#vov-video"),o=e.querySelector("#vov-video-meta"),n=e.querySelector("#vov-export");a.addEventListener("change",async()=>{var l;const d=(l=a.files)==null?void 0:l[0];if(d){i=d,o.textContent=`Loading ${d.name}…`;try{s=await fe(d);const c=s.duration<=Ie+Ge;o.textContent=`${d.name} — ${s.videoWidth}×${s.videoHeight}, ${Z(s.duration)}`+(c?" (too short for overlay)":""),n.disabled=c}catch(c){o.textContent=`Failed to read video: ${c.message}`,n.disabled=!0}}}),n.addEventListener("click",async()=>{if(!(!i||!s)){n.disabled=!0,r.start(),t.setStatus("Building composition…");try{const d=new de("Video overlay sample"),l=d.addVideoMedia(i.name,i.size,0,s.duration,s,i,i.type||"video/mp4");t.setStatus("Extracting source audio…"),await ne(d,l,i,{startTimeOnTimelineMs:0,trimStartMs:0,durationMs:s.duration});const c=Ie,h=s.duration-Ie-Ge,m=d.addVideoMedia(i.name,i.size,c,h,s,i,i.type||"video/mp4"),f=s.videoWidth??1,u=s.videoHeight??1,v=Ke/f*100,E=Ke/u*100;d.updateMedia(m,{overlayX:v,overlayY:E,overlayWidth:_e,overlayHeight:_e,videoAudioVolume:0}),t.setProgress(0,"Exporting");const F=await ce(d,S=>t.setProgress(S.percentage,`Exporting segment ${S.currentSegment}/${S.totalSegments}`)),b=he(d,"video-overlay");oe(F,b),t.setStatus(`Done. Saved ${b} (${(F.size/1024/1024).toFixed(2)} MB).`)}catch(d){t.setError(`Export failed: ${d.message}`)}finally{r.stop(),n.disabled=!1}}})}async function Vi(e){return new Promise((t,r)=>{const i=URL.createObjectURL(e),s=new Audio;s.preload="metadata",s.src=i,s.addEventListener("loadedmetadata",()=>{URL.revokeObjectURL(i),t(Math.round(s.duration*1e3))}),s.addEventListener("error",()=>{URL.revokeObjectURL(i),r(new Error(`Failed to read audio duration for ${e.name}`))})})}function Ui(e){e.innerHTML=`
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
  `;const t=ae(),r=le();e.appendChild(t.element),e.appendChild(r.element);let i=null,s=null,a=null,o=0;const n=e.querySelector("#aud-video"),d=e.querySelector("#aud-audio"),l=e.querySelector("#aud-video-meta"),c=e.querySelector("#aud-audio-meta"),h=e.querySelector("#aud-export");function m(){h.disabled=!(i&&s&&a)}n.addEventListener("change",async()=>{var u;const f=(u=n.files)==null?void 0:u[0];if(f){i=f,l.textContent=`Loading ${f.name}…`;try{s=await fe(f),l.textContent=`${f.name} — ${s.videoWidth}×${s.videoHeight}, ${Z(s.duration)}`}catch(v){l.textContent=`Failed to read video: ${v.message}`,i=null,s=null}m()}}),d.addEventListener("change",async()=>{var u;const f=(u=d.files)==null?void 0:u[0];if(!f)a=null,o=0,c.textContent="No audio loaded.";else{a=f,c.textContent=`Loading ${f.name}…`;try{o=await Vi(f),c.textContent=`${f.name} — ${Z(o)}`}catch(v){c.textContent=`Failed to read audio: ${v.message}`,a=null,o=0}}m()}),h.addEventListener("click",async()=>{if(!(!i||!s||!a)){h.disabled=!0,r.start(),t.setStatus("Building composition…");try{const f=new de("Custom audio sample"),u=f.addVideoMedia(i.name,i.size,0,s.duration,s,i,i.type||"video/mp4");f.updateMedia(u,{videoAudioVolume:0});const v=Math.min(o,s.duration);f.addAudioMedia(a.name,a.size,a,0,v,o,100,0,a.type||"audio/wav"),t.setProgress(0,"Exporting");const E=await ce(f,b=>t.setProgress(b.percentage,`Exporting segment ${b.currentSegment}/${b.totalSegments}`)),F=he(f,"custom-audio");oe(E,F),t.setStatus(`Done. Saved ${F} (${(E.size/1024/1024).toFixed(2)} MB).`)}catch(f){t.setError(`Export failed: ${f.message}`)}finally{r.stop(),h.disabled=!1}}})}function Oi(e){e.innerHTML=`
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
  `;const t=ae(),r=le();e.appendChild(t.element),e.appendChild(r.element);const i=[{file:null,details:null},{file:null,details:null}],s=e.querySelector("#st-export");function a(){s.disabled=!i.every(n=>n.file&&n.details)}function o(n){const d=e.querySelector(`#st-video-${n+1}`),l=e.querySelector(`#st-video-${n+1}-meta`);d.addEventListener("change",async()=>{var h;const c=(h=d.files)==null?void 0:h[0];if(c){i[n].file=c,l.textContent=`Loading ${c.name}…`;try{i[n].details=await fe(c);const m=i[n].details;l.textContent=`${c.name} — ${m.videoWidth}×${m.videoHeight}, ${Z(m.duration)}`}catch(m){l.textContent=`Failed to read video: ${m.message}`,i[n].file=null,i[n].details=null}a()}})}o(0),o(1),s.addEventListener("click",async()=>{if(i.every(n=>n.file&&n.details)){s.disabled=!0,r.start(),t.setStatus("Building composition…");try{const n=new de("Stitch sample");let d=0;for(const h of i){const m=h.file,f=h.details,u=n.addVideoMedia(m.name,m.size,d,f.duration,f,m,m.type||"video/mp4");t.setStatus(`Extracting audio from ${m.name}…`),await ne(n,u,m,{startTimeOnTimelineMs:d,trimStartMs:0,durationMs:f.duration}),d+=f.duration}t.setProgress(0,"Exporting");const l=await ce(n,h=>t.setProgress(h.percentage,`Exporting segment ${h.currentSegment}/${h.totalSegments}`)),c=he(n,"stitched");oe(l,c),t.setStatus(`Done. Saved ${c} (${(l.size/1024/1024).toFixed(2)} MB).`)}catch(n){t.setError(`Export failed: ${n.message}`)}finally{r.stop(),s.disabled=!1}}})}const zi=["FadeIn","WipeDownIn","WipeUpIn","WipeLeftIn","WipeRightIn","ExplodeIn"],Ri=["FadeOut","WipeDownOut","WipeUpOut","WipeLeftOut","WipeRightOut","ImplodeOut"],qe=1e3;function Ft(e){return['<option value="">(none)</option>',...e.map(t=>`<option value="${t}">${t}</option>`)].join("")}function Hi(e){e.innerHTML=`
    <p class="desc">
      Applies optional start and end transitions to a single video. Each
      transition lasts ${qe/1e3}s.
    </p>

    <div class="field">
      <label for="tr-file">Video file</label>
      <input type="file" id="tr-file" accept="video/*" />
      <div class="file-name" id="tr-meta">No file loaded.</div>
    </div>

    <div class="field">
      <label for="tr-start">Start transition</label>
      <select id="tr-start">${Ft(zi)}</select>
    </div>

    <div class="field">
      <label for="tr-end">End transition</label>
      <select id="tr-end">${Ft(Ri)}</select>
    </div>

    <button class="action" id="tr-export" disabled>Export with transitions</button>
  `;const t=ae(),r=le();e.appendChild(t.element),e.appendChild(r.element);let i=null,s=null;const a=e.querySelector("#tr-file"),o=e.querySelector("#tr-meta"),n=e.querySelector("#tr-start"),d=e.querySelector("#tr-end"),l=e.querySelector("#tr-export");a.addEventListener("change",async()=>{var h;const c=(h=a.files)==null?void 0:h[0];if(c){i=c,o.textContent=`Loading ${c.name}…`;try{s=await fe(c),o.textContent=`${c.name} — ${s.videoWidth}×${s.videoHeight}, ${Z(s.duration)}`,l.disabled=!1}catch(m){o.textContent=`Failed to read video: ${m.message}`,l.disabled=!0}}}),l.addEventListener("click",async()=>{if(!(!i||!s)){l.disabled=!0,r.start(),t.setStatus("Building composition…");try{const c=new de("Transitions sample"),h=c.addVideoMedia(i.name,i.size,0,s.duration,s,i,i.type||"video/mp4");t.setStatus("Extracting source audio…"),await ne(c,h,i,{startTimeOnTimelineMs:0,trimStartMs:0,durationMs:s.duration});const m=n.value,f=d.value;m&&c.addTransition(m,0,qe),f&&c.addTransition(f,0,qe),t.setProgress(0,"Exporting");const u=await ce(c,E=>t.setProgress(E.percentage,`Exporting segment ${E.currentSegment}/${E.totalSegments}`)),v=he(c,"transitions");oe(u,v),t.setStatus(`Done. Saved ${v} (${(u.size/1024/1024).toFixed(2)} MB).`)}catch(c){t.setError(`Export failed: ${c.message}`)}finally{r.stop(),l.disabled=!1}}})}const Ni=["none","topDown","bottomUp","fromLeft","fromRight","perspectiveCrawl","captionsTop","captionsMiddle","captionsBottom"];function Wi(){return Ni.map(e=>`<option value="${e}">${e}</option>`).join("")}function Gi(e){e.innerHTML=`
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
      <select id="ti-animation">${Wi()}</select>
    </div>

    <div class="field">
      <label for="ti-file">Video file</label>
      <input type="file" id="ti-file" accept="video/*" />
      <div class="file-name" id="ti-meta">No file loaded.</div>
    </div>

    <button class="action" id="ti-export" disabled>Export with title</button>
  `;const t=ae(),r=le();e.appendChild(t.element),e.appendChild(r.element);let i=null,s=null;const a=e.querySelector("#ti-text"),o=e.querySelector("#ti-animation"),n=e.querySelector("#ti-file"),d=e.querySelector("#ti-meta"),l=e.querySelector("#ti-export");n.addEventListener("change",async()=>{var h;const c=(h=n.files)==null?void 0:h[0];if(c){i=c,d.textContent=`Loading ${c.name}…`;try{s=await fe(c),d.textContent=`${c.name} — ${s.videoWidth}×${s.videoHeight}, ${Z(s.duration)}`,l.disabled=!1}catch(m){d.textContent=`Failed to read video: ${m.message}`,l.disabled=!0}}}),l.addEventListener("click",async()=>{if(!(!i||!s)){l.disabled=!0,r.start(),t.setStatus("Building composition…");try{const c=new de("Titles sample"),h=c.addVideoMedia(i.name,i.size,0,s.duration,s,i,i.type||"video/mp4");t.setStatus("Extracting source audio…"),await ne(c,h,i,{startTimeOnTimelineMs:0,trimStartMs:0,durationMs:s.duration});const m={text:a.value||"Title",font:"sans-serif",fontSize:72,backgroundColor:"transparent",textColor:"#ffffff",animation:o.value,textAlign:"center",bold:!0,italic:!1,strikethrough:!1,shadowEnabled:!1,shadowOffset:0,shadowColor:"#000000"},f=Math.floor(s.duration/2);c.addTitleMedia("Title card",0,f,m),t.setProgress(0,"Exporting");const u=await ce(c,E=>t.setProgress(E.percentage,`Exporting segment ${E.currentSegment}/${E.totalSegments}`)),v=he(c,"titles");oe(u,v),t.setStatus(`Done. Saved ${v} (${(u.size/1024/1024).toFixed(2)} MB).`)}catch(c){t.setError(`Export failed: ${c.message}`)}finally{r.stop(),l.disabled=!1}}})}function Ue(e){const t=document.createElement("div");t.className="field";const r=document.createElement("label"),i=`${e.idPrefix}-file`;r.htmlFor=i,r.textContent=e.label,t.appendChild(r);const s=document.createElement("input");s.type="file",s.id=i,s.accept="video/*",t.appendChild(s);const a=document.createElement("div");a.className="file-name",a.textContent="No file loaded.",t.appendChild(a);const o={element:t,file:null,details:null};return s.addEventListener("change",async()=>{var d;const n=((d=s.files)==null?void 0:d[0])??null;if(!n){o.file=null,o.details=null,a.textContent="No file loaded.",e.onChange(null,null);return}a.textContent=`Loading ${n.name}…`;try{const l=await fe(n);o.file=n,o.details=l,a.textContent=`${n.name} — ${l.videoWidth}×${l.videoHeight}, ${Z(l.duration)}`,e.onChange(n,l)}catch(l){o.file=null,o.details=null,a.textContent=`Failed to read video: ${l.message}`,e.onChange(null,null)}}),o}function Pe(e){const t=document.createElement("div");t.className="field";const r=document.createElement("label");r.textContent=e.label,t.appendChild(r);const i=document.createElement("div");i.className="range-row",t.appendChild(i);const s=document.createElement("input");s.type="range",s.min=String(e.min),s.max=String(e.max),s.step=String(e.step??1);const a=e.value??e.min;s.value=String(a),i.appendChild(s);const o=document.createElement("span");o.className="value";const n=e.format??(h=>String(h));o.textContent=n(a),i.appendChild(o);let d=a;function l(h){d=h,o.textContent=n(h)}return s.addEventListener("input",()=>{var h;l(Number(s.value)),(h=e.onChange)==null||h.call(e,d)}),{element:t,get value(){return d},setValue(h){s.value=String(h),l(Number(s.value))},setRange(h,m,f){s.min=String(h),s.max=String(m),f!==void 0&&(s.step=String(f)),l(Number(s.value))},setDisabled(h){s.disabled=h}}}function Lt(e={}){const t=e.minGapMs??100,r=e.stepMs??100,i=e.startLabel??"Start",s=e.endLabel??"End",a=document.createElement("div");let o=0,n,d;function l(){var c;(c=e.onChange)==null||c.call(e,n.value,d.value)}return n=Pe({label:i,min:0,max:0,step:r,value:0,format:Z,onChange:c=>{if(c>=d.value){const h=Math.max(0,d.value-t);n.setValue(h)}l()}}),d=Pe({label:s,min:0,max:0,step:r,value:0,format:Z,onChange:c=>{if(c<=n.value){const h=Math.min(o,n.value+t);d.setValue(h)}l()}}),a.appendChild(n.element),a.appendChild(d.element),{element:a,get startMs(){return n.value},get endMs(){return d.value},setDuration(c){o=c,n.setRange(0,c,r),d.setRange(0,c,r),n.setValue(0),d.setValue(c)},setDisabled(c){n.setDisabled(c),d.setDisabled(c)}}}function _i(e){e.innerHTML=`
    <p class="desc">
      Mutes or replaces a window of the video's audio with a censor tone.
      The video plays through unchanged; only the selected range of the
      audio track is replaced.
    </p>
  `;let t=null,r=null;const i=Ue({label:"Video file",idPrefix:"bleep",onChange:(h,m)=>{t=h,r=m,m?(o.setDuration(m.duration),o.setDisabled(!1)):(o.setDuration(0),o.setDisabled(!0)),c()}});e.appendChild(i.element);const s=document.createElement("div");s.className="field",s.innerHTML=`
    <label for="bleep-kind">Bleep kind</label>
    <select id="bleep-kind">
      <option value="tone">Tone (high-pitched censor)</option>
      <option value="silent">Silent</option>
    </select>
  `,e.appendChild(s);const a=s.querySelector("#bleep-kind"),o=Lt({startLabel:"Bleep start",endLabel:"Bleep end",onChange:()=>c()});o.setDisabled(!0),e.appendChild(o.element);const n=document.createElement("button");n.className="action",n.textContent="Export with bleep",n.disabled=!0,e.appendChild(n);const d=ae(),l=le();e.appendChild(d.element),e.appendChild(l.element);function c(){n.disabled=!(t&&r&&o.endMs>o.startMs)}n.addEventListener("click",async()=>{if(!(!t||!r)){n.disabled=!0,l.start(),d.setStatus("Building composition…");try{const h=new de("Bleeps sample"),m=h.addVideoMedia(t.name,t.size,0,r.duration,r,t,t.type||"video/mp4");d.setStatus("Extracting source audio…"),await ne(h,m,t,{startTimeOnTimelineMs:0,trimStartMs:0,durationMs:r.duration}),h.addBleep(m,a.value,o.startMs,o.endMs-o.startMs),d.setProgress(0,"Exporting");const f=await ce(h,v=>d.setProgress(v.percentage,`Exporting segment ${v.currentSegment}/${v.totalSegments}`)),u=he(h,"bleeped");oe(f,u),d.setStatus(`Done. Saved ${u} (${(f.size/1024/1024).toFixed(2)} MB).`)}catch(h){d.setError(`Export failed: ${h.message}`)}finally{l.stop(),n.disabled=!1}}})}const Ki=[{value:"BlackAndWhite",label:"Black & White"},{value:"Brightness",label:"Brightness"},{value:"Contrast",label:"Contrast"},{value:"CoolTone",label:"Cool Tone"},{value:"Dreamy",label:"Dreamy"},{value:"HighContrastBW",label:"High Contrast B&W"},{value:"HueRotate",label:"Hue Rotate"},{value:"Invert",label:"Invert"},{value:"Saturate",label:"Saturate"},{value:"Sepia",label:"Sepia"},{value:"Vintage",label:"Vintage"},{value:"WarmTone",label:"Warm Tone"},{value:"Blur-50",label:"Blur"},{value:"TintRed-60",label:"Tint (Red)"},{value:"TintGreen-60",label:"Tint (Green)"},{value:"TintBlue-60",label:"Tint (Blue)"}];function qi(e){e.innerHTML=`
    <p class="desc">
      Applies a single video filter to the source and re-exports.
    </p>
  `;let t=null,r=null;const i=Ue({label:"Video file",idPrefix:"flt",onChange:(l,c)=>{t=l,r=c,o.disabled=!(l&&c)}});e.appendChild(i.element);const s=document.createElement("div");s.className="field",s.innerHTML=`
    <label for="flt-select">Filter</label>
    <select id="flt-select">
      ${Ki.map(l=>`<option value="${l.value}">${l.label}</option>`).join("")}
    </select>
  `,e.appendChild(s);const a=s.querySelector("#flt-select"),o=document.createElement("button");o.className="action",o.textContent="Export with filter",o.disabled=!0,e.appendChild(o);const n=ae(),d=le();e.appendChild(n.element),e.appendChild(d.element),o.addEventListener("click",async()=>{if(!(!t||!r)){o.disabled=!0,d.start(),n.setStatus("Building composition…");try{const l=new de("Filters sample"),c=l.addVideoMedia(t.name,t.size,0,r.duration,r,t,t.type||"video/mp4");l.updateMedia(c,{filters:[a.value]}),n.setStatus("Extracting source audio…"),await ne(l,c,t,{startTimeOnTimelineMs:0,trimStartMs:0,durationMs:r.duration}),n.setProgress(0,"Exporting");const h=await ce(l,f=>n.setProgress(f.percentage,`Exporting segment ${f.currentSegment}/${f.totalSegments}`)),m=he(l,"filtered");oe(h,m),n.setStatus(`Done. Saved ${m} (${(h.size/1024/1024).toFixed(2)} MB).`)}catch(l){n.setError(`Export failed: ${l.message}`)}finally{d.stop(),o.disabled=!1}}})}async function ji(e){const t=URL.createObjectURL(e),r=document.createElement("video");return r.preload="auto",r.muted=!0,r.src=t,await new Promise((i,s)=>{r.addEventListener("loadeddata",()=>i(),{once:!0}),r.addEventListener("error",()=>s(new Error("Failed to load video")),{once:!0})}),r}function Yi(e,t){return new Promise((r,i)=>{const s=()=>{e.removeEventListener("seeked",s);try{const a=document.createElement("canvas");a.width=e.videoWidth,a.height=e.videoHeight;const o=a.getContext("2d");if(!o)throw new Error("Failed to acquire 2D context");o.drawImage(e,0,0,a.width,a.height),a.toBlob(n=>{n?r(n):i(new Error("Canvas toBlob returned null"))},"image/png")}catch(a){i(a)}};e.addEventListener("seeked",s),e.currentTime=t})}function Xi(e){e.innerHTML=`
    <p class="desc">
      Captures a single frame at the chosen start time and holds it on
      screen for the chosen duration. The video resumes after the freeze.
    </p>
  `;let t=null,r=null;const i=Ue({label:"Video file",idPrefix:"fz",onChange:(l,c)=>{t=l,r=c,c?(s.setRange(0,Math.max(0,c.duration-100),100),s.setValue(Math.floor(c.duration/2)),s.setDisabled(!1),a.setDisabled(!1),o.disabled=!1):(s.setDisabled(!0),a.setDisabled(!0),o.disabled=!0)}});e.appendChild(i.element);const s=Pe({label:"Freeze start",min:0,max:0,step:100,value:0,format:Z});s.setDisabled(!0),e.appendChild(s.element);const a=Pe({label:"Freeze duration (seconds)",min:1,max:10,step:1,value:2,format:l=>`${l}s`});a.setDisabled(!0),e.appendChild(a.element);const o=document.createElement("button");o.className="action",o.textContent="Export with freeze",o.disabled=!0,e.appendChild(o);const n=ae(),d=le();e.appendChild(n.element),e.appendChild(d.element),o.addEventListener("click",async()=>{if(!t||!r)return;o.disabled=!0,d.start();const l=s.value,c=a.value*1e3,h=r.duration;let m=null;try{n.setStatus("Capturing freeze frame…"),m=await ji(t);const f=await Yi(m,l/1e3),u=new File([f],`freeze-${l}.png`,{type:"image/png"});n.setStatus("Building composition…");const v=new de("Freeze sample");if(l>0){const y=v.addVideoMedia(t.name,t.size,0,l,r,t,t.type||"video/mp4");v.updateMedia(y,{trimStartMs:0,durationMs:l}),n.setStatus("Extracting source audio…"),await ne(v,y,t,{startTimeOnTimelineMs:0,trimStartMs:0,durationMs:l})}const E={text:"",font:"sans-serif",fontSize:48,backgroundColor:"transparent",backgroundImageFile:u,textColor:"transparent",animation:"none",textAlign:"center",bold:!1,italic:!1,strikethrough:!1,shadowEnabled:!1,shadowOffset:0,shadowColor:"#000000"};v.addTitleMedia("Freeze frame",l,c,E);const F=h-l;if(F>0){const y=v.addVideoMedia(t.name,t.size,l+c,F,r,t,t.type||"video/mp4");v.updateMedia(y,{trimStartMs:l,durationMs:F}),await ne(v,y,t,{startTimeOnTimelineMs:l+c,trimStartMs:l,durationMs:F})}n.setProgress(0,"Exporting");const b=await ce(v,y=>n.setProgress(y.percentage,`Exporting segment ${y.currentSegment}/${y.totalSegments}`)),S=he(v,"frozen");oe(b,S),n.setStatus(`Done. Saved ${S} (${(b.size/1024/1024).toFixed(2)} MB).`)}catch(f){n.setError(`Export failed: ${f.message}`)}finally{m&&URL.revokeObjectURL(m.src),d.stop(),o.disabled=!1}})}function Zi(e,t){return new Promise((r,i)=>{const s=()=>{e.removeEventListener("seeked",s),e.removeEventListener("error",a);try{const o=document.createElement("canvas");o.width=e.videoWidth,o.height=e.videoHeight;const n=o.getContext("2d");if(!n)throw new Error("Failed to acquire 2D context");n.drawImage(e,0,0,o.width,o.height),o.toBlob(d=>{d?r(d):i(new Error("Canvas toBlob returned null"))},"image/png")}catch(o){i(o)}},a=()=>{e.removeEventListener("seeked",s),e.removeEventListener("error",a),i(new Error("Video seek failed"))};e.addEventListener("seeked",s),e.addEventListener("error",a),e.currentTime=t})}async function Qi(e){const t=URL.createObjectURL(e),r=document.createElement("video");return r.preload="auto",r.muted=!0,r.src=t,await new Promise((i,s)=>{r.addEventListener("loadeddata",()=>i(),{once:!0}),r.addEventListener("error",()=>s(new Error("Failed to load video")),{once:!0})}),r}function Et(e,t,r){if(t<=e||r<=0)return 0;const i=(t-e)/1e3;return Math.max(0,Math.floor(i*r)+1)}function Ji(e){e.innerHTML=`
    <p class="desc">
      Captures still frames between the chosen start and end times at the
      selected frame rate. Each frame is downloaded as an individual PNG.
    </p>
  `;let t=null,r=null;const i=Ue({label:"Video file",idPrefix:"ex",onChange:(c,h)=>{t=c,r=h,h?(s.setDuration(h.duration),s.setDisabled(!1),a.setDisabled(!1)):(s.setDuration(0),s.setDisabled(!0),a.setDisabled(!0)),l()}});e.appendChild(i.element);const s=Lt({startLabel:"Start time",endLabel:"End time",onChange:()=>l()});s.setDisabled(!0),e.appendChild(s.element);const a=Pe({label:"Frames per second",min:1,max:30,step:1,value:1,format:c=>`${c} fps`,onChange:()=>l()});a.setDisabled(!0),e.appendChild(a.element);const o=document.createElement("div");o.className="field file-name",o.textContent="Select a video to begin.",e.appendChild(o);const n=document.createElement("button");n.className="action",n.textContent="Extract frames",n.disabled=!0,e.appendChild(n);const d=ae();e.appendChild(d.element);function l(){if(!t||!r){o.textContent="Select a video to begin.",n.disabled=!0;return}const c=Et(s.startMs,s.endMs,a.value),h=Math.max(0,s.endMs-s.startMs);o.textContent=`Will extract ${c} frame(s) from ${Z(s.startMs)} to ${Z(s.endMs)} (${(h/1e3).toFixed(1)}s @ ${a.value} fps).`,n.disabled=c===0}n.addEventListener("click",async()=>{if(!t||!r)return;n.disabled=!0;const c=s.startMs,h=s.endMs,m=a.value,f=Et(c,h,m),u=1e3/m,v=t.name.replace(/\.[^.]+$/,"");d.setStatus("Loading video for capture…");let E=null;try{E=await Qi(t);for(let F=0;F<f;F++){const b=Math.min(h,c+F*u);d.setProgress(Math.round((F+1)/f*100),`Capturing frame ${F+1}/${f} at ${Z(b)}`);const S=await Zi(E,b/1e3),y=`${v}-frame-${String(F+1).padStart(4,"0")}.png`;oe(S,y)}d.setStatus(`Done. Extracted ${f} frame(s).`)}catch(F){d.setError(`Extract failed: ${F.message}`)}finally{E&&URL.revokeObjectURL(E.src),n.disabled=!1}})}const er=`/**\r
 * Scenario 1 — Tip & Tail trim and export.\r
 */\r
\r
import { VideolabComposer } from '@videolab/core';\r
import type { VideoDetails } from '@videolab/core';\r
import { createDebugLog } from '../components/debugLog';\r
import { createStatusBar } from '../components/statusBar';\r
import {\r
  attachSourceAudio,\r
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
      statusBar.setStatus('Extracting source audio…');\r
      await attachSourceAudio(composer, guid, file, {\r
        startTimeOnTimelineMs: 0,\r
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
`,tr=`/**\r
 * Scenario 2 — Image overlay.\r
 */\r
\r
import { VideolabComposer } from '@videolab/core';\r
import type { VideoDetails } from '@videolab/core';\r
import { createDebugLog } from '../components/debugLog';\r
import { createStatusBar } from '../components/statusBar';\r
import {\r
  attachSourceAudio,\r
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
      statusBar.setStatus('Extracting source audio…');\r
      await attachSourceAudio(composer, videoGuid, videoFile, {\r
        startTimeOnTimelineMs: 0,\r
        trimStartMs: 0,\r
        durationMs: videoDetails.duration,\r
      });\r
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
`,ir=`/**\r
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
  attachSourceAudio,\r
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
      const baseGuid = composer.addVideoMedia(\r
        file.name,\r
        file.size,\r
        0,\r
        details.duration,\r
        details,\r
        file,\r
        file.type || 'video/mp4'\r
      );\r
\r
      statusBar.setStatus('Extracting source audio…');\r
      await attachSourceAudio(composer, baseGuid, file, {\r
        startTimeOnTimelineMs: 0,\r
        trimStartMs: 0,\r
        durationMs: details.duration,\r
      });\r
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
`,rr=`/**\r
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
`,sr=`/**\r
 * Scenario 4 — Video stitching.\r
 */\r
\r
import { VideolabComposer } from '@videolab/core';\r
import type { VideoDetails } from '@videolab/core';\r
import { createDebugLog } from '../components/debugLog';\r
import { createStatusBar } from '../components/statusBar';\r
import {\r
  attachSourceAudio,\r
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
        const guid = composer.addVideoMedia(\r
          file.name,\r
          file.size,\r
          cursor,\r
          details.duration,\r
          details,\r
          file,\r
          file.type || 'video/mp4'\r
        );\r
        statusBar.setStatus(\`Extracting audio from \${file.name}…\`);\r
        await attachSourceAudio(composer, guid, file, {\r
          startTimeOnTimelineMs: cursor,\r
          trimStartMs: 0,\r
          durationMs: details.duration,\r
        });\r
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
`,ar=`/**\r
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
  attachSourceAudio,\r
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
const TRANSITION_DURATION_MS = 1000;\r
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
      Applies optional start and end transitions to a single video. Each\r
      transition lasts \${TRANSITION_DURATION_MS / 1000}s.\r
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
      <select id="tr-start">\${buildOptions(START_TRANSITIONS)}</select>\r
    </div>\r
\r
    <div class="field">\r
      <label for="tr-end">End transition</label>\r
      <select id="tr-end">\${buildOptions(END_TRANSITIONS)}</select>\r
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
  const exportBtn = host.querySelector<HTMLButtonElement>('#tr-export')!;\r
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
      const videoGuid = composer.addVideoMedia(\r
        file.name,\r
        file.size,\r
        0,\r
        details.duration,\r
        details,\r
        file,\r
        file.type || 'video/mp4'\r
      );\r
\r
      statusBar.setStatus('Extracting source audio…');\r
      await attachSourceAudio(composer, videoGuid, file, {\r
        startTimeOnTimelineMs: 0,\r
        trimStartMs: 0,\r
        durationMs: details.duration,\r
      });\r
\r
      // Attach the chosen transitions. \`addTransition\` figures out the\r
      // correct anchor time on the parent video for start vs end kinds, so\r
      // we can pass time 0 for both and it does the right thing.\r
      const startKind = startSelect.value as TransitionType | '';\r
      const endKind = endSelect.value as TransitionType | '';\r
      if (startKind) {\r
        composer.addTransition(startKind, 0, TRANSITION_DURATION_MS);\r
      }\r
      if (endKind) {\r
        composer.addTransition(endKind, 0, TRANSITION_DURATION_MS);\r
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
`,or=`/**\r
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
  attachSourceAudio,\r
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
      const videoGuid = composer.addVideoMedia(\r
        file.name,\r
        file.size,\r
        0,\r
        details.duration,\r
        details,\r
        file,\r
        file.type || 'video/mp4'\r
      );\r
\r
      statusBar.setStatus('Extracting source audio…');\r
      await attachSourceAudio(composer, videoGuid, file, {\r
        startTimeOnTimelineMs: 0,\r
        trimStartMs: 0,\r
        durationMs: details.duration,\r
      });\r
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
`,nr=`/**\r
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
import { attachSourceAudio, downloadBlob, outputFileNameFor, runExport } from '../util';\r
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
      statusBar.setStatus('Extracting source audio…');\r
      await attachSourceAudio(composer, videoGuid, videoFile, {\r
        startTimeOnTimelineMs: 0,\r
        trimStartMs: 0,\r
        durationMs: videoDetails.duration,\r
      });\r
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
`,dr=`/**\r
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
import { attachSourceAudio, downloadBlob, outputFileNameFor, runExport } from '../util';\r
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
      statusBar.setStatus('Extracting source audio…');\r
      await attachSourceAudio(composer, videoGuid, videoFile, {\r
        startTimeOnTimelineMs: 0,\r
        trimStartMs: 0,\r
        durationMs: videoDetails.duration,\r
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
`,lr=`/**\r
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
  attachSourceAudio,\r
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
        statusBar.setStatus('Extracting source audio…');\r
        await attachSourceAudio(composer, firstGuid, videoFile, {\r
          startTimeOnTimelineMs: 0,\r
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
        await attachSourceAudio(composer, tailGuid, videoFile, {\r
          startTimeOnTimelineMs: freezeStartMs + freezeDurationMs,\r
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
`,cr=`/**\r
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
`;Gt({logger:{message:e=>console.log(`[videolab] ${e.type}: ${e.text}`),progress:e=>console.log(`[videolab] progress: ${e.percentage}%`)}});const Le=[{id:"bleeps",label:"Bleeps",render:_i,source:nr},{id:"audio",label:"Custom audio",render:Ui,source:rr},{id:"extract",label:"Extract frames",render:Ji,source:cr},{id:"filters",label:"Filters",render:qi,source:dr},{id:"freeze",label:"Freeze frame",render:Xi,source:lr},{id:"overlay",label:"Image overlay",render:Bi,source:tr},{id:"trim",label:"Tip and tail",render:Ii,source:er},{id:"titles",label:"Titles",render:Gi,source:or},{id:"transitions",label:"Transitions",render:Hi,source:ar},{id:"video-overlay",label:"Video overlay",render:Li,source:ir},{id:"stitch",label:"Video stitching",render:Oi,source:sr}],Vt=document.getElementById("nav"),Be=document.getElementById("main");function hr(e){Be.innerHTML="";const t=document.createElement("div");t.className="tab-bar";const r=document.createElement("button");r.className="tab active",r.textContent=e.label;const i=document.createElement("button");i.className="tab",i.textContent="Source",t.appendChild(r),t.appendChild(i),Be.appendChild(t);const s=document.createElement("div");s.className="tab-panel",Be.appendChild(s);const a=document.createElement("div");a.className="tab-panel hidden";const o=document.createElement("pre");o.className="source-view";const n=document.createElement("code");n.textContent=e.source,o.appendChild(n),a.appendChild(o),Be.appendChild(a),e.render(s),r.addEventListener("click",()=>{r.classList.add("active"),i.classList.remove("active"),s.classList.remove("hidden"),a.classList.add("hidden")}),i.addEventListener("click",()=>{i.classList.add("active"),r.classList.remove("active"),a.classList.remove("hidden"),s.classList.add("hidden")})}function Ut(e){const t=Le.find(r=>r.id===e)??Le[0];for(const r of Vt.querySelectorAll("button"))r.classList.toggle("active",r.dataset.id===t.id);hr(t)}for(const e of Le){const t=document.createElement("button");t.textContent=e.label,t.dataset.id=e.id,t.addEventListener("click",()=>Ut(e.id)),Vt.appendChild(t)}Ut(Le[0].id);
