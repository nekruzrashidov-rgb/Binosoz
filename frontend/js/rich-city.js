/* Living city of the 3D tour. Built from frontend/tools/tour-city (npm ci && npm run build) — do not edit. Three.js r180 (MIT), meshoptimizer decoder (MIT). */
(()=>{var Yi=0,Kc=1,ir=2;var va=1,mo=2;var Ma=100;var ba=204,Sa=205;var Oa=0,Fa=1,Ba=2,Ps=3,ka=4,Va=5,Ha=6,Ga=7,Wa=0;var wa="attached",Jc="detached",Xa=300;var bn=1e3,li=1001,Ls=1002,Zi=1003,qa=1004;var Ya=1005;var as=1006,Za=1007;var sr=1008;var Ka=1009;var go=1015;var Ja=1023;var $c=1028;var xo=2200,_o=2201,jc=2202,ui=2300,fi=2301,Hr=2302,ci=2400,hi=2401,Ds=2402,yo=2500,Qc=2501,$a=0,rr=1,ls=2;var ja=0;var Qa="",Wt="srgb",Re="srgb-linear",Ta="linear",Gr="srgb";var ai=7680;var Aa=519;var Wr=35044;var Wn=2e3,Xr=2001;var Xn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let s=i.indexOf(e);s!==-1&&i.splice(s,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let s=0,r=i.length;s<r;s++)i[s].call(this,t);t.target=null}}},le=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],lc=1234567,Es=Math.PI/180,Ki=180/Math.PI;function Ue(){let a=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(le[a&255]+le[a>>8&255]+le[a>>16&255]+le[a>>24&255]+"-"+le[t&255]+le[t>>8&255]+"-"+le[t>>16&15|64]+le[t>>24&255]+"-"+le[e&63|128]+le[e>>8&255]+"-"+le[e>>16&255]+le[e>>24&255]+le[n&255]+le[n>>8&255]+le[n>>16&255]+le[n>>24&255]).toLowerCase()}function _t(a,t,e){return Math.max(t,Math.min(e,a))}function tl(a,t){return(a%t+t)%t}function qh(a,t,e,n,i){return n+(a-t)*(i-n)/(e-t)}function Yh(a,t,e){return a!==t?(e-a)/(t-a):0}function Rs(a,t,e){return(1-e)*a+e*t}function Zh(a,t,e,n){return Rs(a,t,1-Math.exp(-e*n))}function Kh(a,t=1){return t-Math.abs(tl(a,t*2)-t)}function Jh(a,t,e){return a<=t?0:a>=e?1:(a=(a-t)/(e-t),a*a*(3-2*a))}function $h(a,t,e){return a<=t?0:a>=e?1:(a=(a-t)/(e-t),a*a*a*(a*(a*6-15)+10))}function jh(a,t){return a+Math.floor(Math.random()*(t-a+1))}function Qh(a,t){return a+Math.random()*(t-a)}function tu(a){return a*(.5-Math.random())}function eu(a){a!==void 0&&(lc=a);let t=lc+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function nu(a){return a*Es}function iu(a){return a*Ki}function su(a){return(a&a-1)===0&&a!==0}function ru(a){return Math.pow(2,Math.ceil(Math.log(a)/Math.LN2))}function ou(a){return Math.pow(2,Math.floor(Math.log(a)/Math.LN2))}function au(a,t,e,n,i){let s=Math.cos,r=Math.sin,o=s(e/2),l=r(e/2),c=s((t+n)/2),h=r((t+n)/2),u=s((t-n)/2),f=r((t-n)/2),d=s((n-t)/2),m=r((n-t)/2);switch(i){case"XYX":a.set(o*h,l*u,l*f,o*c);break;case"YZY":a.set(l*f,o*h,l*u,o*c);break;case"ZXZ":a.set(l*u,l*f,o*h,o*c);break;case"XZX":a.set(o*h,l*m,l*d,o*c);break;case"YXY":a.set(l*d,o*h,l*m,o*c);break;case"ZYZ":a.set(l*m,l*d,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Ke(a,t){switch(t.constructor){case Float32Array:return a;case Uint32Array:return a/4294967295;case Uint16Array:return a/65535;case Uint8Array:return a/255;case Int32Array:return Math.max(a/2147483647,-1);case Int16Array:return Math.max(a/32767,-1);case Int8Array:return Math.max(a/127,-1);default:throw new Error("Invalid component type.")}}function Ct(a,t){switch(t.constructor){case Float32Array:return a;case Uint32Array:return Math.round(a*4294967295);case Uint16Array:return Math.round(a*65535);case Uint8Array:return Math.round(a*255);case Int32Array:return Math.round(a*2147483647);case Int16Array:return Math.round(a*32767);case Int8Array:return Math.round(a*127);default:throw new Error("Invalid component type.")}}var el={DEG2RAD:Es,RAD2DEG:Ki,generateUUID:Ue,clamp:_t,euclideanModulo:tl,mapLinear:qh,inverseLerp:Yh,lerp:Rs,damp:Zh,pingpong:Kh,smoothstep:Jh,smootherstep:$h,randInt:jh,randFloat:Qh,randFloatSpread:tu,seededRandom:eu,degToRad:nu,radToDeg:iu,isPowerOfTwo:su,ceilPowerOfTwo:ru,floorPowerOfTwo:ou,setQuaternionFromProperEuler:au,normalize:Ct,denormalize:Ke},rt=class a{constructor(t=0,e=0){a.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=_t(this.x,t.x,e.x),this.y=_t(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=_t(this.x,t,e),this.y=_t(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(_t(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(_t(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),s=this.x-t.x,r=this.y-t.y;return this.x=s*n-r*i+t.x,this.y=s*i+r*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Jt=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,s,r,o){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],f=s[r+0],d=s[r+1],m=s[r+2],_=s[r+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(o===1){t[e+0]=f,t[e+1]=d,t[e+2]=m,t[e+3]=_;return}if(u!==_||l!==f||c!==d||h!==m){let x=1-o,y=l*f+c*d+h*m+u*_,w=y>=0?1:-1,R=1-y*y;if(R>Number.EPSILON){let E=Math.sqrt(R),S=Math.atan2(E,y*w);x=Math.sin(x*S)/E,o=Math.sin(o*S)/E}let A=o*w;if(l=l*x+f*A,c=c*x+d*A,h=h*x+m*A,u=u*x+_*A,x===1-o){let E=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=E,c*=E,h*=E,u*=E}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,s,r){let o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=s[r],f=s[r+1],d=s[r+2],m=s[r+3];return t[e]=o*m+h*u+l*d-c*f,t[e+1]=l*m+h*f+c*u-o*d,t[e+2]=c*m+h*d+o*f-l*u,t[e+3]=h*m-o*u-l*f-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,s=t._z,r=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),u=o(s/2),f=l(n/2),d=l(i/2),m=l(s/2);switch(r){case"XYZ":this._x=f*h*u+c*d*m,this._y=c*d*u-f*h*m,this._z=c*h*m+f*d*u,this._w=c*h*u-f*d*m;break;case"YXZ":this._x=f*h*u+c*d*m,this._y=c*d*u-f*h*m,this._z=c*h*m-f*d*u,this._w=c*h*u+f*d*m;break;case"ZXY":this._x=f*h*u-c*d*m,this._y=c*d*u+f*h*m,this._z=c*h*m+f*d*u,this._w=c*h*u-f*d*m;break;case"ZYX":this._x=f*h*u-c*d*m,this._y=c*d*u+f*h*m,this._z=c*h*m-f*d*u,this._w=c*h*u+f*d*m;break;case"YZX":this._x=f*h*u+c*d*m,this._y=c*d*u+f*h*m,this._z=c*h*m-f*d*u,this._w=c*h*u-f*d*m;break;case"XZY":this._x=f*h*u-c*d*m,this._y=c*d*u-f*h*m,this._z=c*h*m+f*d*u,this._w=c*h*u+f*d*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],s=e[8],r=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],f=n+o+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(s-c)*d,this._z=(r-i)*d}else if(n>o&&n>u){let d=2*Math.sqrt(1+n-o-u);this._w=(h-l)/d,this._x=.25*d,this._y=(i+r)/d,this._z=(s+c)/d}else if(o>u){let d=2*Math.sqrt(1+o-n-u);this._w=(s-c)/d,this._x=(i+r)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+u-n-o);this._w=(r-i)/d,this._x=(s+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(_t(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,s=t._z,r=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+r*o+i*c-s*l,this._y=i*h+r*l+s*o-n*c,this._z=s*h+r*c+n*l-i*o,this._w=r*h-n*o-i*l-s*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,i=this._y,s=this._z,r=this._w,o=r*t._w+n*t._x+i*t._y+s*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=r,this._x=n,this._y=i,this._z=s,this;let l=1-o*o;if(l<=Number.EPSILON){let d=1-e;return this._w=d*r+e*this._w,this._x=d*n+e*this._x,this._y=d*i+e*this._y,this._z=d*s+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-e)*h)/c,f=Math.sin(e*h)/c;return this._w=r*u+this._w*f,this._x=n*u+this._x*f,this._y=i*u+this._y*f,this._z=s*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},D=class a{constructor(t=0,e=0,n=0){a.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(cc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(cc.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6]*i,this.y=s[1]*e+s[4]*n+s[7]*i,this.z=s[2]*e+s[5]*n+s[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,s=t.elements,r=1/(s[3]*e+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*e+s[4]*n+s[8]*i+s[12])*r,this.y=(s[1]*e+s[5]*n+s[9]*i+s[13])*r,this.z=(s[2]*e+s[6]*n+s[10]*i+s[14])*r,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,s=t.x,r=t.y,o=t.z,l=t.w,c=2*(r*i-o*n),h=2*(o*e-s*i),u=2*(s*n-r*e);return this.x=e+l*c+r*u-o*h,this.y=n+l*h+o*c-s*u,this.z=i+l*u+s*h-r*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[4]*n+s[8]*i,this.y=s[1]*e+s[5]*n+s[9]*i,this.z=s[2]*e+s[6]*n+s[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=_t(this.x,t.x,e.x),this.y=_t(this.y,t.y,e.y),this.z=_t(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=_t(this.x,t,e),this.y=_t(this.y,t,e),this.z=_t(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(_t(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,s=t.z,r=e.x,o=e.y,l=e.z;return this.x=i*l-s*o,this.y=s*r-n*l,this.z=n*o-i*r,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Wo.copy(this).projectOnVector(t),this.sub(Wo)}reflect(t){return this.sub(Wo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(_t(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Wo=new D,cc=new Jt,mt=class a{constructor(t,e,n,i,s,r,o,l,c){a.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,r,o,l,c)}set(t,e,n,i,s,r,o,l,c){let h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=s,h[5]=l,h[6]=n,h[7]=r,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,r=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],f=n[2],d=n[5],m=n[8],_=i[0],x=i[3],y=i[6],w=i[1],R=i[4],A=i[7],E=i[2],S=i[5],I=i[8];return s[0]=r*_+o*w+l*E,s[3]=r*x+o*R+l*S,s[6]=r*y+o*A+l*I,s[1]=c*_+h*w+u*E,s[4]=c*x+h*R+u*S,s[7]=c*y+h*A+u*I,s[2]=f*_+d*w+m*E,s[5]=f*x+d*R+m*S,s[8]=f*y+d*A+m*I,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*r*h-e*o*c-n*s*h+n*o*l+i*s*c-i*r*l}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*r-o*c,f=o*l-h*s,d=c*s-r*l,m=e*u+n*f+i*d;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/m;return t[0]=u*_,t[1]=(i*c-h*n)*_,t[2]=(o*n-i*r)*_,t[3]=f*_,t[4]=(h*e-i*l)*_,t[5]=(i*s-o*e)*_,t[6]=d*_,t[7]=(n*l-c*e)*_,t[8]=(r*e-n*s)*_,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,s,r,o){let l=Math.cos(s),c=Math.sin(s);return this.set(n*l,n*c,-n*(l*r+c*o)+r+t,-i*c,i*l,-i*(-c*r+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Xo.makeScale(t,e)),this}rotate(t){return this.premultiply(Xo.makeRotation(-t)),this}translate(t,e){return this.premultiply(Xo.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Xo=new mt;function th(a){for(let t=a.length-1;t>=0;--t)if(a[t]>=65535)return!0;return!1}function qr(a){return document.createElementNS("http://www.w3.org/1999/xhtml",a)}var hc={};function Ea(a){a in hc||(hc[a]=!0,console.warn(a))}var uc=new mt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),fc=new mt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function lu(){let a={enabled:!0,workingColorSpace:Re,spaces:{},convert:function(i,s,r){return this.enabled===!1||s===r||!s||!r||(this.spaces[s].transfer===Gr&&(i.r=Mn(i.r),i.g=Mn(i.g),i.b=Mn(i.b)),this.spaces[s].primaries!==this.spaces[r].primaries&&(i.applyMatrix3(this.spaces[s].toXYZ),i.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===Gr&&(i.r=Xi(i.r),i.g=Xi(i.g),i.b=Xi(i.b))),i},workingToColorSpace:function(i,s){return this.convert(i,this.workingColorSpace,s)},colorSpaceToWorking:function(i,s){return this.convert(i,s,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Qa?Ta:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,s=this.workingColorSpace){return i.fromArray(this.spaces[s].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,s,r){return i.copy(this.spaces[s].toXYZ).multiply(this.spaces[r].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(i,s){return Ea("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),a.workingToColorSpace(i,s)},toWorkingColorSpace:function(i,s){return Ea("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),a.colorSpaceToWorking(i,s)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return a.define({[Re]:{primaries:t,whitePoint:n,transfer:Ta,toXYZ:uc,fromXYZ:fc,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Wt},outputColorSpaceConfig:{drawingBufferColorSpace:Wt}},[Wt]:{primaries:t,whitePoint:n,transfer:Gr,toXYZ:uc,fromXYZ:fc,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Wt}}}),a}var ge=lu();function Mn(a){return a<.04045?a*.0773993808:Math.pow(a*.9478672986+.0521327014,2.4)}function Xi(a){return a<.0031308?a*12.92:1.055*Math.pow(a,.41666)-.055}var Di,Yr=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Di===void 0&&(Di=qr("canvas")),Di.width=t.width,Di.height=t.height;let i=Di.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=Di}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=qr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),s=i.data;for(let r=0;r<s.length;r++)s[r]=Mn(s[r]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Mn(e[n]/255)*255):e[n]=Mn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},cu=1e6,Zr=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:cu++}),this.uuid=Ue(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let r=0,o=i.length;r<o;r++)i[r].isDataTexture?s.push(qo(i[r].image)):s.push(qo(i[r]))}else s=qo(i);n.url=s}return e||(t.images[this.uuid]=n),n}};function qo(a){return typeof HTMLImageElement<"u"&&a instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&a instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&a instanceof ImageBitmap?Yr.getDataURL(a):a.data?{data:Array.from(a.data),width:a.width,height:a.height,type:a.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var hu=1e6,Yo=new D,ze=class a extends Xn{constructor(t=a.DEFAULT_IMAGE,e=a.DEFAULT_MAPPING,n=li,i=li,s=as,r=sr,o=Ja,l=Ka,c=a.DEFAULT_ANISOTROPY,h=Qa){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:hu++}),this.uuid=Ue(),this.name="",this.source=new Zr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=r,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new rt(0,0),this.repeat=new rt(1,1),this.center=new rt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new mt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Yo).x}get height(){return this.source.getSize(Yo).y}get depth(){return this.source.getSize(Yo).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Xa)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case bn:t.x=t.x-Math.floor(t.x);break;case li:t.x=t.x<0?0:1;break;case Ls:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case bn:t.y=t.y-Math.floor(t.y);break;case li:t.y=t.y<0?0:1;break;case Ls:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};ze.DEFAULT_IMAGE=null;ze.DEFAULT_MAPPING=Xa;ze.DEFAULT_ANISOTROPY=1;var he=class a{constructor(t=0,e=0,n=0,i=1){a.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,s=this.w,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i+r[12]*s,this.y=r[1]*e+r[5]*n+r[9]*i+r[13]*s,this.z=r[2]*e+r[6]*n+r[10]*i+r[14]*s,this.w=r[3]*e+r[7]*n+r[11]*i+r[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,s,l=t.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],m=l[9],_=l[2],x=l[6],y=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-_)<.01&&Math.abs(m-x)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+_)<.1&&Math.abs(m+x)<.1&&Math.abs(c+d+y-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let R=(c+1)/2,A=(d+1)/2,E=(y+1)/2,S=(h+f)/4,I=(u+_)/4,P=(m+x)/4;return R>A&&R>E?R<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(R),i=S/n,s=I/n):A>E?A<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(A),n=S/i,s=P/i):E<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(E),n=I/s,i=P/s),this.set(n,i,s,e),this}let w=Math.sqrt((x-m)*(x-m)+(u-_)*(u-_)+(f-h)*(f-h));return Math.abs(w)<.001&&(w=1),this.x=(x-m)/w,this.y=(u-_)/w,this.z=(f-h)/w,this.w=Math.acos((c+d+y-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=_t(this.x,t.x,e.x),this.y=_t(this.y,t.y,e.y),this.z=_t(this.z,t.z,e.z),this.w=_t(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=_t(this.x,t,e),this.y=_t(this.y,t,e),this.z=_t(this.z,t,e),this.w=_t(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(_t(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var xe=class{constructor(t=new D(1/0,1/0,1/0),e=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(qe.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(qe.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=qe.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let s=n.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0)for(let r=0,o=s.count;r<o;r++)t.isMesh===!0?t.getVertexPosition(r,qe):qe.fromBufferAttribute(s,r),qe.applyMatrix4(t.matrixWorld),this.expandByPoint(qe);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),mr.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),mr.copy(n.boundingBox)),mr.applyMatrix4(t.matrixWorld),this.union(mr)}let i=t.children;for(let s=0,r=i.length;s<r;s++)this.expandByObject(i[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,qe),qe.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(_s),gr.subVectors(this.max,_s),Ni.subVectors(t.a,_s),Ui.subVectors(t.b,_s),zi.subVectors(t.c,_s),On.subVectors(Ui,Ni),Fn.subVectors(zi,Ui),ii.subVectors(Ni,zi);let e=[0,-On.z,On.y,0,-Fn.z,Fn.y,0,-ii.z,ii.y,On.z,0,-On.x,Fn.z,0,-Fn.x,ii.z,0,-ii.x,-On.y,On.x,0,-Fn.y,Fn.x,0,-ii.y,ii.x,0];return!Zo(e,Ni,Ui,zi,gr)||(e=[1,0,0,0,1,0,0,0,1],!Zo(e,Ni,Ui,zi,gr))?!1:(xr.crossVectors(On,Fn),e=[xr.x,xr.y,xr.z],Zo(e,Ni,Ui,zi,gr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,qe).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(qe).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(pn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),pn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),pn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),pn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),pn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),pn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),pn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),pn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(pn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},pn=[new D,new D,new D,new D,new D,new D,new D,new D],qe=new D,mr=new xe,Ni=new D,Ui=new D,zi=new D,On=new D,Fn=new D,ii=new D,_s=new D,gr=new D,xr=new D,si=new D;function Zo(a,t,e,n,i){for(let s=0,r=a.length-3;s<=r;s+=3){si.fromArray(a,s);let o=i.x*Math.abs(si.x)+i.y*Math.abs(si.y)+i.z*Math.abs(si.z),l=t.dot(si),c=e.dot(si),h=n.dot(si);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var uu=new xe,ys=new D,Ko=new D,Me=class{constructor(t=new D,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):uu.setFromPoints(t).getCenter(n);let i=0;for(let s=0,r=t.length;s<r;s++)i=Math.max(i,n.distanceToSquared(t[s]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ys.subVectors(t,this.center);let e=ys.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(ys,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Ko.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ys.copy(t.center).add(Ko)),this.expandByPoint(ys.copy(t.center).sub(Ko))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},mn=new D,Jo=new D,_r=new D,Bn=new D,$o=new D,yr=new D,jo=new D,di=class{constructor(t=new D,e=new D(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,mn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=mn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(mn.copy(this.origin).addScaledVector(this.direction,e),mn.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){Jo.copy(t).add(e).multiplyScalar(.5),_r.copy(e).sub(t).normalize(),Bn.copy(this.origin).sub(Jo);let s=t.distanceTo(e)*.5,r=-this.direction.dot(_r),o=Bn.dot(this.direction),l=-Bn.dot(_r),c=Bn.lengthSq(),h=Math.abs(1-r*r),u,f,d,m;if(h>0)if(u=r*l-o,f=r*o-l,m=s*h,u>=0)if(f>=-m)if(f<=m){let _=1/h;u*=_,f*=_,d=u*(u+r*f+2*o)+f*(r*u+f+2*l)+c}else f=s,u=Math.max(0,-(r*f+o)),d=-u*u+f*(f+2*l)+c;else f=-s,u=Math.max(0,-(r*f+o)),d=-u*u+f*(f+2*l)+c;else f<=-m?(u=Math.max(0,-(-r*s+o)),f=u>0?-s:Math.min(Math.max(-s,-l),s),d=-u*u+f*(f+2*l)+c):f<=m?(u=0,f=Math.min(Math.max(-s,-l),s),d=f*(f+2*l)+c):(u=Math.max(0,-(r*s+o)),f=u>0?s:Math.min(Math.max(-s,-l),s),d=-u*u+f*(f+2*l)+c);else f=r>0?-s:s,u=Math.max(0,-(r*f+o)),d=-u*u+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(Jo).addScaledVector(_r,f),d}intersectSphere(t,e){mn.subVectors(t.center,this.origin);let n=mn.dot(this.direction),i=mn.dot(mn)-n*n,s=t.radius*t.radius;if(i>s)return null;let r=Math.sqrt(s-i),o=n-r,l=n+r;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,s,r,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(n=(t.min.x-f.x)*c,i=(t.max.x-f.x)*c):(n=(t.max.x-f.x)*c,i=(t.min.x-f.x)*c),h>=0?(s=(t.min.y-f.y)*h,r=(t.max.y-f.y)*h):(s=(t.max.y-f.y)*h,r=(t.min.y-f.y)*h),n>r||s>i||((s>n||isNaN(n))&&(n=s),(r<i||isNaN(i))&&(i=r),u>=0?(o=(t.min.z-f.z)*u,l=(t.max.z-f.z)*u):(o=(t.max.z-f.z)*u,l=(t.min.z-f.z)*u),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,mn)!==null}intersectTriangle(t,e,n,i,s){$o.subVectors(e,t),yr.subVectors(n,t),jo.crossVectors($o,yr);let r=this.direction.dot(jo),o;if(r>0){if(i)return null;o=1}else if(r<0)o=-1,r=-r;else return null;Bn.subVectors(this.origin,t);let l=o*this.direction.dot(yr.crossVectors(Bn,yr));if(l<0)return null;let c=o*this.direction.dot($o.cross(Bn));if(c<0||l+c>r)return null;let h=-o*Bn.dot(jo);return h<0?null:this.at(h/r,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ft=class a{constructor(t,e,n,i,s,r,o,l,c,h,u,f,d,m,_,x){a.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,r,o,l,c,h,u,f,d,m,_,x)}set(t,e,n,i,s,r,o,l,c,h,u,f,d,m,_,x){let y=this.elements;return y[0]=t,y[4]=e,y[8]=n,y[12]=i,y[1]=s,y[5]=r,y[9]=o,y[13]=l,y[2]=c,y[6]=h,y[10]=u,y[14]=f,y[3]=d,y[7]=m,y[11]=_,y[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new a().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,i=1/Oi.setFromMatrixColumn(t,0).length(),s=1/Oi.setFromMatrixColumn(t,1).length(),r=1/Oi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*s,e[5]=n[5]*s,e[6]=n[6]*s,e[7]=0,e[8]=n[8]*r,e[9]=n[9]*r,e[10]=n[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,s=t.z,r=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(s),u=Math.sin(s);if(t.order==="XYZ"){let f=r*h,d=r*u,m=o*h,_=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=d+m*c,e[5]=f-_*c,e[9]=-o*l,e[2]=_-f*c,e[6]=m+d*c,e[10]=r*l}else if(t.order==="YXZ"){let f=l*h,d=l*u,m=c*h,_=c*u;e[0]=f+_*o,e[4]=m*o-d,e[8]=r*c,e[1]=r*u,e[5]=r*h,e[9]=-o,e[2]=d*o-m,e[6]=_+f*o,e[10]=r*l}else if(t.order==="ZXY"){let f=l*h,d=l*u,m=c*h,_=c*u;e[0]=f-_*o,e[4]=-r*u,e[8]=m+d*o,e[1]=d+m*o,e[5]=r*h,e[9]=_-f*o,e[2]=-r*c,e[6]=o,e[10]=r*l}else if(t.order==="ZYX"){let f=r*h,d=r*u,m=o*h,_=o*u;e[0]=l*h,e[4]=m*c-d,e[8]=f*c+_,e[1]=l*u,e[5]=_*c+f,e[9]=d*c-m,e[2]=-c,e[6]=o*l,e[10]=r*l}else if(t.order==="YZX"){let f=r*l,d=r*c,m=o*l,_=o*c;e[0]=l*h,e[4]=_-f*u,e[8]=m*u+d,e[1]=u,e[5]=r*h,e[9]=-o*h,e[2]=-c*h,e[6]=d*u+m,e[10]=f-_*u}else if(t.order==="XZY"){let f=r*l,d=r*c,m=o*l,_=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=f*u+_,e[5]=r*h,e[9]=d*u-m,e[2]=m*u-d,e[6]=o*h,e[10]=_*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(fu,t,du)}lookAt(t,e,n){let i=this.elements;return Ae.subVectors(t,e),Ae.lengthSq()===0&&(Ae.z=1),Ae.normalize(),kn.crossVectors(n,Ae),kn.lengthSq()===0&&(Math.abs(n.z)===1?Ae.x+=1e-4:Ae.z+=1e-4,Ae.normalize(),kn.crossVectors(n,Ae)),kn.normalize(),vr.crossVectors(Ae,kn),i[0]=kn.x,i[4]=vr.x,i[8]=Ae.x,i[1]=kn.y,i[5]=vr.y,i[9]=Ae.y,i[2]=kn.z,i[6]=vr.z,i[10]=Ae.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,r=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],f=n[9],d=n[13],m=n[2],_=n[6],x=n[10],y=n[14],w=n[3],R=n[7],A=n[11],E=n[15],S=i[0],I=i[4],P=i[8],z=i[12],V=i[1],j=i[5],Y=i[9],W=i[13],U=i[2],B=i[6],$=i[10],K=i[14],lt=i[3],ut=i[7],ct=i[11],nt=i[15];return s[0]=r*S+o*V+l*U+c*lt,s[4]=r*I+o*j+l*B+c*ut,s[8]=r*P+o*Y+l*$+c*ct,s[12]=r*z+o*W+l*K+c*nt,s[1]=h*S+u*V+f*U+d*lt,s[5]=h*I+u*j+f*B+d*ut,s[9]=h*P+u*Y+f*$+d*ct,s[13]=h*z+u*W+f*K+d*nt,s[2]=m*S+_*V+x*U+y*lt,s[6]=m*I+_*j+x*B+y*ut,s[10]=m*P+_*Y+x*$+y*ct,s[14]=m*z+_*W+x*K+y*nt,s[3]=w*S+R*V+A*U+E*lt,s[7]=w*I+R*j+A*B+E*ut,s[11]=w*P+R*Y+A*$+E*ct,s[15]=w*z+R*W+A*K+E*nt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],s=t[12],r=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],f=t[10],d=t[14],m=t[3],_=t[7],x=t[11],y=t[15];return m*(+s*l*u-i*c*u-s*o*f+n*c*f+i*o*d-n*l*d)+_*(+e*l*d-e*c*f+s*r*f-i*r*d+i*c*h-s*l*h)+x*(+e*c*u-e*o*d-s*r*u+n*r*d+s*o*h-n*c*h)+y*(-i*o*h-e*l*u+e*o*f+i*r*u-n*r*f+n*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],f=t[10],d=t[11],m=t[12],_=t[13],x=t[14],y=t[15],w=u*x*c-_*f*c+_*l*d-o*x*d-u*l*y+o*f*y,R=m*f*c-h*x*c-m*l*d+r*x*d+h*l*y-r*f*y,A=h*_*c-m*u*c+m*o*d-r*_*d-h*o*y+r*u*y,E=m*u*l-h*_*l-m*o*f+r*_*f+h*o*x-r*u*x,S=e*w+n*R+i*A+s*E;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let I=1/S;return t[0]=w*I,t[1]=(_*f*s-u*x*s-_*i*d+n*x*d+u*i*y-n*f*y)*I,t[2]=(o*x*s-_*l*s+_*i*c-n*x*c-o*i*y+n*l*y)*I,t[3]=(u*l*s-o*f*s-u*i*c+n*f*c+o*i*d-n*l*d)*I,t[4]=R*I,t[5]=(h*x*s-m*f*s+m*i*d-e*x*d-h*i*y+e*f*y)*I,t[6]=(m*l*s-r*x*s-m*i*c+e*x*c+r*i*y-e*l*y)*I,t[7]=(r*f*s-h*l*s+h*i*c-e*f*c-r*i*d+e*l*d)*I,t[8]=A*I,t[9]=(m*u*s-h*_*s-m*n*d+e*_*d+h*n*y-e*u*y)*I,t[10]=(r*_*s-m*o*s+m*n*c-e*_*c-r*n*y+e*o*y)*I,t[11]=(h*o*s-r*u*s-h*n*c+e*u*c+r*n*d-e*o*d)*I,t[12]=E*I,t[13]=(h*_*i-m*u*i+m*n*f-e*_*f-h*n*x+e*u*x)*I,t[14]=(m*o*i-r*_*i-m*n*l+e*_*l+r*n*x-e*o*x)*I,t[15]=(r*u*i-h*o*i+h*n*l-e*u*l-r*n*f+e*o*f)*I,this}scale(t){let e=this.elements,n=t.x,i=t.y,s=t.z;return e[0]*=n,e[4]*=i,e[8]*=s,e[1]*=n,e[5]*=i,e[9]*=s,e[2]*=n,e[6]*=i,e[10]*=s,e[3]*=n,e[7]*=i,e[11]*=s,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),s=1-n,r=t.x,o=t.y,l=t.z,c=s*r,h=s*o;return this.set(c*r+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*r,0,c*l-i*o,h*l+i*r,s*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,s,r){return this.set(1,n,s,0,t,1,r,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,s=e._x,r=e._y,o=e._z,l=e._w,c=s+s,h=r+r,u=o+o,f=s*c,d=s*h,m=s*u,_=r*h,x=r*u,y=o*u,w=l*c,R=l*h,A=l*u,E=n.x,S=n.y,I=n.z;return i[0]=(1-(_+y))*E,i[1]=(d+A)*E,i[2]=(m-R)*E,i[3]=0,i[4]=(d-A)*S,i[5]=(1-(f+y))*S,i[6]=(x+w)*S,i[7]=0,i[8]=(m+R)*I,i[9]=(x-w)*I,i[10]=(1-(f+_))*I,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements,s=Oi.set(i[0],i[1],i[2]).length(),r=Oi.set(i[4],i[5],i[6]).length(),o=Oi.set(i[8],i[9],i[10]).length();this.determinant()<0&&(s=-s),t.x=i[12],t.y=i[13],t.z=i[14],Ye.copy(this);let c=1/s,h=1/r,u=1/o;return Ye.elements[0]*=c,Ye.elements[1]*=c,Ye.elements[2]*=c,Ye.elements[4]*=h,Ye.elements[5]*=h,Ye.elements[6]*=h,Ye.elements[8]*=u,Ye.elements[9]*=u,Ye.elements[10]*=u,e.setFromRotationMatrix(Ye),n.x=s,n.y=r,n.z=o,this}makePerspective(t,e,n,i,s,r,o=Wn,l=!1){let c=this.elements,h=2*s/(e-t),u=2*s/(n-i),f=(e+t)/(e-t),d=(n+i)/(n-i),m,_;if(l)m=s/(r-s),_=r*s/(r-s);else if(o===Wn)m=-(r+s)/(r-s),_=-2*r*s/(r-s);else if(o===Xr)m=-r/(r-s),_=-r*s/(r-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=_,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,s,r,o=Wn,l=!1){let c=this.elements,h=2/(e-t),u=2/(n-i),f=-(e+t)/(e-t),d=-(n+i)/(n-i),m,_;if(l)m=1/(r-s),_=r/(r-s);else if(o===Wn)m=-2/(r-s),_=-(r+s)/(r-s);else if(o===Xr)m=-1/(r-s),_=-s/(r-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=m,c[14]=_,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Oi=new D,Ye=new ft,fu=new D(0,0,0),du=new D(1,1,1),kn=new D,vr=new D,Ae=new D,dc=new ft,pc=new Jt,Je=class a{constructor(t=0,e=0,n=0,i=a.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,s=i[0],r=i[4],o=i[8],l=i[1],c=i[5],h=i[9],u=i[2],f=i[6],d=i[10];switch(e){case"XYZ":this._y=Math.asin(_t(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-r,s)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-_t(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(_t(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-r,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-_t(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-r,c));break;case"YZX":this._z=Math.asin(_t(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-_t(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return dc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(dc,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return pc.setFromEuler(this),this.setFromQuaternion(pc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Je.DEFAULT_ORDER="XYZ";var Kr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},pu=1e6,mc=new D,Fi=new Jt,gn=new ft,Mr=new D,vs=new D,mu=new D,gu=new Jt,gc=new D(1,0,0),xc=new D(0,1,0),_c=new D(0,0,1),yc={type:"added"},xu={type:"removed"},Bi={type:"childadded",child:null},Qo={type:"childremoved",child:null},Ot=class a extends Xn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:pu++}),this.uuid=Ue(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=a.DEFAULT_UP.clone();let t=new D,e=new Je,n=new Jt,i=new D(1,1,1);function s(){n.setFromEuler(e,!1)}function r(){e.setFromQuaternion(n,void 0,!1)}e._onChange(s),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new ft},normalMatrix:{value:new mt}}),this.matrix=new ft,this.matrixWorld=new ft,this.matrixAutoUpdate=a.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=a.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Kr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Fi.setFromAxisAngle(t,e),this.quaternion.multiply(Fi),this}rotateOnWorldAxis(t,e){return Fi.setFromAxisAngle(t,e),this.quaternion.premultiply(Fi),this}rotateX(t){return this.rotateOnAxis(gc,t)}rotateY(t){return this.rotateOnAxis(xc,t)}rotateZ(t){return this.rotateOnAxis(_c,t)}translateOnAxis(t,e){return mc.copy(t).applyQuaternion(this.quaternion),this.position.add(mc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(gc,t)}translateY(t){return this.translateOnAxis(xc,t)}translateZ(t){return this.translateOnAxis(_c,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(gn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Mr.copy(t):Mr.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),vs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?gn.lookAt(vs,Mr,this.up):gn.lookAt(Mr,vs,this.up),this.quaternion.setFromRotationMatrix(gn),i&&(gn.extractRotation(i.matrixWorld),Fi.setFromRotationMatrix(gn),this.quaternion.premultiply(Fi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(yc),Bi.child=t,this.dispatchEvent(Bi),Bi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(xu),Qo.child=t,this.dispatchEvent(Qo),Qo.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),gn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),gn.multiply(t.parent.matrixWorld)),t.applyMatrix4(gn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(yc),Bi.child=t,this.dispatchEvent(Bi),Bi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let r=this.children[n].getObjectByProperty(t,e);if(r!==void 0)return r}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vs,t,mu),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vs,gu,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];s(t.shapes,u)}else s(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(t.materials,this.material[l]));i.material=o}else i.material=s(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];i.animations.push(s(t.animations,l))}}if(e){let o=r(t.geometries),l=r(t.materials),c=r(t.textures),h=r(t.images),u=r(t.shapes),f=r(t.skeletons),d=r(t.animations),m=r(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),m.length>0&&(n.nodes=m)}return n.object=i,n;function r(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}};Ot.DEFAULT_UP=new D(0,1,0);Ot.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ot.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ze=new D,xn=new D,ta=new D,_n=new D,ki=new D,Vi=new D,vc=new D,ea=new D,na=new D,ia=new D,sa=new he,ra=new he,oa=new he,Gn=class a{constructor(t=new D,e=new D,n=new D){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),Ze.subVectors(t,e),i.cross(Ze);let s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(t,e,n,i,s){Ze.subVectors(i,e),xn.subVectors(n,e),ta.subVectors(t,e);let r=Ze.dot(Ze),o=Ze.dot(xn),l=Ze.dot(ta),c=xn.dot(xn),h=xn.dot(ta),u=r*c-o*o;if(u===0)return s.set(0,0,0),null;let f=1/u,d=(c*l-o*h)*f,m=(r*h-o*l)*f;return s.set(1-d-m,m,d)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,_n)===null?!1:_n.x>=0&&_n.y>=0&&_n.x+_n.y<=1}static getInterpolation(t,e,n,i,s,r,o,l){return this.getBarycoord(t,e,n,i,_n)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,_n.x),l.addScaledVector(r,_n.y),l.addScaledVector(o,_n.z),l)}static getInterpolatedAttribute(t,e,n,i,s,r){return sa.setScalar(0),ra.setScalar(0),oa.setScalar(0),sa.fromBufferAttribute(t,e),ra.fromBufferAttribute(t,n),oa.fromBufferAttribute(t,i),r.setScalar(0),r.addScaledVector(sa,s.x),r.addScaledVector(ra,s.y),r.addScaledVector(oa,s.z),r}static isFrontFacing(t,e,n,i){return Ze.subVectors(n,e),xn.subVectors(t,e),Ze.cross(xn).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Ze.subVectors(this.c,this.b),xn.subVectors(this.a,this.b),Ze.cross(xn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return a.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return a.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,s){return a.getInterpolation(t,this.a,this.b,this.c,e,n,i,s)}containsPoint(t){return a.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return a.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,s=this.c,r,o;ki.subVectors(i,n),Vi.subVectors(s,n),ea.subVectors(t,n);let l=ki.dot(ea),c=Vi.dot(ea);if(l<=0&&c<=0)return e.copy(n);na.subVectors(t,i);let h=ki.dot(na),u=Vi.dot(na);if(h>=0&&u<=h)return e.copy(i);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0)return r=l/(l-h),e.copy(n).addScaledVector(ki,r);ia.subVectors(t,s);let d=ki.dot(ia),m=Vi.dot(ia);if(m>=0&&d<=m)return e.copy(s);let _=d*c-l*m;if(_<=0&&c>=0&&m<=0)return o=c/(c-m),e.copy(n).addScaledVector(Vi,o);let x=h*m-d*u;if(x<=0&&u-h>=0&&d-m>=0)return vc.subVectors(s,i),o=(u-h)/(u-h+(d-m)),e.copy(i).addScaledVector(vc,o);let y=1/(x+_+f);return r=_*y,o=f*y,e.copy(n).addScaledVector(ki,r).addScaledVector(Vi,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},eh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Vn={h:0,s:0,l:0},br={h:0,s:0,l:0};function aa(a,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?a+(t-a)*6*e:e<1/2?t:e<2/3?a+(t-a)*6*(2/3-e):a}var pt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Wt){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ge.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=ge.workingColorSpace){return this.r=t,this.g=e,this.b=n,ge.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=ge.workingColorSpace){if(t=tl(t,1),e=_t(e,0,1),n=_t(n,0,1),e===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+e):n+e-n*e,r=2*n-s;this.r=aa(r,s,t+1/3),this.g=aa(r,s,t),this.b=aa(r,s,t-1/3)}return ge.colorSpaceToWorking(this,i),this}setStyle(t,e=Wt){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let s,r=i[1],o=i[2];switch(r){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let s=i[1],r=s.length;if(r===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(s,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Wt){let n=eh[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Mn(t.r),this.g=Mn(t.g),this.b=Mn(t.b),this}copyLinearToSRGB(t){return this.r=Xi(t.r),this.g=Xi(t.g),this.b=Xi(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Wt){return ge.workingToColorSpace(ce.copy(this),t),Math.round(_t(ce.r*255,0,255))*65536+Math.round(_t(ce.g*255,0,255))*256+Math.round(_t(ce.b*255,0,255))}getHexString(t=Wt){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ge.workingColorSpace){ge.workingToColorSpace(ce.copy(this),e);let n=ce.r,i=ce.g,s=ce.b,r=Math.max(n,i,s),o=Math.min(n,i,s),l,c,h=(o+r)/2;if(o===r)l=0,c=0;else{let u=r-o;switch(c=h<=.5?u/(r+o):u/(2-r-o),r){case n:l=(i-s)/u+(i<s?6:0);break;case i:l=(s-n)/u+2;break;case s:l=(n-i)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ge.workingColorSpace){return ge.workingToColorSpace(ce.copy(this),e),t.r=ce.r,t.g=ce.g,t.b=ce.b,t}getStyle(t=Wt){ge.workingToColorSpace(ce.copy(this),t);let e=ce.r,n=ce.g,i=ce.b;return t!==Wt?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(Vn),this.setHSL(Vn.h+t,Vn.s+e,Vn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Vn),t.getHSL(br);let n=Rs(Vn.h,br.h,e),i=Rs(Vn.s,br.s,e),s=Rs(Vn.l,br.l,e);return this.setHSL(n,i,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,s=t.elements;return this.r=s[0]*e+s[3]*n+s[6]*i,this.g=s[1]*e+s[4]*n+s[7]*i,this.b=s[2]*e+s[5]*n+s[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ce=new pt;pt.NAMES=eh;var _u=1e6,Oe=class extends Xn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:_u++}),this.uuid=Ue(),this.name="",this.type="Material",this.blending=va,this.side=Yi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ba,this.blendDst=Sa,this.blendEquation=Ma,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new pt(0,0,0),this.blendAlpha=0,this.depthFunc=Ps,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Aa,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ai,this.stencilZFail=ai,this.stencilZPass=ai,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==va&&(n.blending=this.blending),this.side!==Yi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==ba&&(n.blendSrc=this.blendSrc),this.blendDst!==Sa&&(n.blendDst=this.blendDst),this.blendEquation!==Ma&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ps&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Aa&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ai&&(n.stencilFail=this.stencilFail),this.stencilZFail!==ai&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==ai&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(s){let r=[];for(let o in s){let l=s[o];delete l.metadata,r.push(l)}return r}if(e){let s=i(t.textures),r=i(t.images);s.length>0&&(n.textures=s),r.length>0&&(n.images=r)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=e[s].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Dt=class extends Oe{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new pt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Je,this.combine=Wa,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Kt=new D,Sr=new rt,yu=1e6,$t=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:yu++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Wr,this.updateRanges=[],this.gpuType=go,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Sr.fromBufferAttribute(this,e),Sr.applyMatrix3(t),this.setXY(e,Sr.x,Sr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Kt.fromBufferAttribute(this,e),Kt.applyMatrix3(t),this.setXYZ(e,Kt.x,Kt.y,Kt.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Kt.fromBufferAttribute(this,e),Kt.applyMatrix4(t),this.setXYZ(e,Kt.x,Kt.y,Kt.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Kt.fromBufferAttribute(this,e),Kt.applyNormalMatrix(t),this.setXYZ(e,Kt.x,Kt.y,Kt.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Kt.fromBufferAttribute(this,e),Kt.transformDirection(t),this.setXYZ(e,Kt.x,Kt.y,Kt.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Ke(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Ct(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Ke(e,this.array)),e}setX(t,e){return this.normalized&&(e=Ct(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Ke(e,this.array)),e}setY(t,e){return this.normalized&&(e=Ct(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Ke(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Ct(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Ke(e,this.array)),e}setW(t,e){return this.normalized&&(e=Ct(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Ct(e,this.array),n=Ct(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=Ct(e,this.array),n=Ct(n,this.array),i=Ct(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,s){return t*=this.itemSize,this.normalized&&(e=Ct(e,this.array),n=Ct(n,this.array),i=Ct(i,this.array),s=Ct(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Wr&&(t.usage=this.usage),t}};var Jr=class extends $t{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var $r=class extends $t{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Lt=class extends $t{constructor(t,e,n){super(new Float32Array(t),e,n)}},vu=1e6,Ne=new ft,la=new Ot,Hi=new D,Ee=new xe,Ms=new xe,ie=new D,jt=class a extends Xn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:vu++}),this.uuid=Ue(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(th(t)?$r:Jr)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new mt().getNormalMatrix(t);n.applyNormalMatrix(s),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Ne.makeRotationFromQuaternion(t),this.applyMatrix4(Ne),this}rotateX(t){return Ne.makeRotationX(t),this.applyMatrix4(Ne),this}rotateY(t){return Ne.makeRotationY(t),this.applyMatrix4(Ne),this}rotateZ(t){return Ne.makeRotationZ(t),this.applyMatrix4(Ne),this}translate(t,e,n){return Ne.makeTranslation(t,e,n),this.applyMatrix4(Ne),this}scale(t,e,n){return Ne.makeScale(t,e,n),this.applyMatrix4(Ne),this}lookAt(t){return la.lookAt(t),la.updateMatrix(),this.applyMatrix4(la.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Hi).negate(),this.translate(Hi.x,Hi.y,Hi.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,s=t.length;i<s;i++){let r=t[i];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new Lt(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let s=t[i];e.setXYZ(i,s.x,s.y,s.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new xe);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let s=e[n];Ee.setFromBufferAttribute(s),this.morphTargetsRelative?(ie.addVectors(this.boundingBox.min,Ee.min),this.boundingBox.expandByPoint(ie),ie.addVectors(this.boundingBox.max,Ee.max),this.boundingBox.expandByPoint(ie)):(this.boundingBox.expandByPoint(Ee.min),this.boundingBox.expandByPoint(Ee.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Me);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(t){let n=this.boundingSphere.center;if(Ee.setFromBufferAttribute(t),e)for(let s=0,r=e.length;s<r;s++){let o=e[s];Ms.setFromBufferAttribute(o),this.morphTargetsRelative?(ie.addVectors(Ee.min,Ms.min),Ee.expandByPoint(ie),ie.addVectors(Ee.max,Ms.max),Ee.expandByPoint(ie)):(Ee.expandByPoint(Ms.min),Ee.expandByPoint(Ms.max))}Ee.getCenter(n);let i=0;for(let s=0,r=t.count;s<r;s++)ie.fromBufferAttribute(t,s),i=Math.max(i,n.distanceToSquared(ie));if(e)for(let s=0,r=e.length;s<r;s++){let o=e[s],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)ie.fromBufferAttribute(o,c),l&&(Hi.fromBufferAttribute(t,c),ie.add(Hi)),i=Math.max(i,n.distanceToSquared(ie))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,s=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new $t(new Float32Array(4*n.count),4));let r=this.getAttribute("tangent"),o=[],l=[];for(let P=0;P<n.count;P++)o[P]=new D,l[P]=new D;let c=new D,h=new D,u=new D,f=new rt,d=new rt,m=new rt,_=new D,x=new D;function y(P,z,V){c.fromBufferAttribute(n,P),h.fromBufferAttribute(n,z),u.fromBufferAttribute(n,V),f.fromBufferAttribute(s,P),d.fromBufferAttribute(s,z),m.fromBufferAttribute(s,V),h.sub(c),u.sub(c),d.sub(f),m.sub(f);let j=1/(d.x*m.y-m.x*d.y);isFinite(j)&&(_.copy(h).multiplyScalar(m.y).addScaledVector(u,-d.y).multiplyScalar(j),x.copy(u).multiplyScalar(d.x).addScaledVector(h,-m.x).multiplyScalar(j),o[P].add(_),o[z].add(_),o[V].add(_),l[P].add(x),l[z].add(x),l[V].add(x))}let w=this.groups;w.length===0&&(w=[{start:0,count:t.count}]);for(let P=0,z=w.length;P<z;++P){let V=w[P],j=V.start,Y=V.count;for(let W=j,U=j+Y;W<U;W+=3)y(t.getX(W+0),t.getX(W+1),t.getX(W+2))}let R=new D,A=new D,E=new D,S=new D;function I(P){E.fromBufferAttribute(i,P),S.copy(E);let z=o[P];R.copy(z),R.sub(E.multiplyScalar(E.dot(z))).normalize(),A.crossVectors(S,z);let j=A.dot(l[P])<0?-1:1;r.setXYZW(P,R.x,R.y,R.z,j)}for(let P=0,z=w.length;P<z;++P){let V=w[P],j=V.start,Y=V.count;for(let W=j,U=j+Y;W<U;W+=3)I(t.getX(W+0)),I(t.getX(W+1)),I(t.getX(W+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new $t(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let i=new D,s=new D,r=new D,o=new D,l=new D,c=new D,h=new D,u=new D;if(t)for(let f=0,d=t.count;f<d;f+=3){let m=t.getX(f+0),_=t.getX(f+1),x=t.getX(f+2);i.fromBufferAttribute(e,m),s.fromBufferAttribute(e,_),r.fromBufferAttribute(e,x),h.subVectors(r,s),u.subVectors(i,s),h.cross(u),o.fromBufferAttribute(n,m),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,x),o.add(h),l.add(h),c.add(h),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(x,c.x,c.y,c.z)}else for(let f=0,d=e.count;f<d;f+=3)i.fromBufferAttribute(e,f+0),s.fromBufferAttribute(e,f+1),r.fromBufferAttribute(e,f+2),h.subVectors(r,s),u.subVectors(i,s),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)ie.fromBufferAttribute(t,e),ie.normalize(),t.setXYZ(e,ie.x,ie.y,ie.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,f=new c.constructor(l.length*h),d=0,m=0;for(let _=0,x=l.length;_<x;_++){o.isInterleavedBufferAttribute?d=l[_]*o.data.stride+o.offset:d=l[_]*h;for(let y=0;y<h;y++)f[m++]=c[d++]}return new $t(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new a,n=this.index.array,i=this.attributes;for(let o in i){let l=i[o],c=t(l,n);e.setAttribute(o,c)}let s=this.morphAttributes;for(let o in s){let l=[],c=s[o];for(let h=0,u=c.length;h<u;h++){let f=c[h],d=t(f,n);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let r=this.groups;for(let o=0,l=r.length;o<l;o++){let c=r[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let i={},s=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];h.push(d.toJSON(t.data))}h.length>0&&(i[l]=h,s=!0)}s&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let i=t.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(e))}let s=t.morphAttributes;for(let c in s){let h=[],u=s[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let r=t.groups;for(let c=0,h=r.length;c<h;c++){let u=r[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Mc=new ft,ri=new di,wr=new Me,bc=new D,Tr=new D,Ar=new D,Er=new D,ca=new D,Rr=new D,Sc=new D,Cr=new D,Ut=class extends Ot{constructor(t=new jt,e=new Dt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(t,e){let n=this.geometry,i=n.attributes.position,s=n.morphAttributes.position,r=n.morphTargetsRelative;e.fromBufferAttribute(i,t);let o=this.morphTargetInfluences;if(s&&o){Rr.set(0,0,0);for(let l=0,c=s.length;l<c;l++){let h=o[l],u=s[l];h!==0&&(ca.fromBufferAttribute(u,t),r?Rr.addScaledVector(ca,h):Rr.addScaledVector(ca.sub(e),h))}e.add(Rr)}return e}raycast(t,e){let n=this.geometry,i=this.material,s=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),wr.copy(n.boundingSphere),wr.applyMatrix4(s),ri.copy(t.ray).recast(t.near),!(wr.containsPoint(ri.origin)===!1&&(ri.intersectSphere(wr,bc)===null||ri.origin.distanceToSquared(bc)>(t.far-t.near)**2))&&(Mc.copy(s).invert(),ri.copy(t.ray).applyMatrix4(Mc),!(n.boundingBox!==null&&ri.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,ri)))}_computeIntersections(t,e,n){let i,s=this.geometry,r=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,f=s.groups,d=s.drawRange;if(o!==null)if(Array.isArray(r))for(let m=0,_=f.length;m<_;m++){let x=f[m],y=r[x.materialIndex],w=Math.max(x.start,d.start),R=Math.min(o.count,Math.min(x.start+x.count,d.start+d.count));for(let A=w,E=R;A<E;A+=3){let S=o.getX(A),I=o.getX(A+1),P=o.getX(A+2);i=Ir(this,y,t,n,c,h,u,S,I,P),i&&(i.faceIndex=Math.floor(A/3),i.face.materialIndex=x.materialIndex,e.push(i))}}else{let m=Math.max(0,d.start),_=Math.min(o.count,d.start+d.count);for(let x=m,y=_;x<y;x+=3){let w=o.getX(x),R=o.getX(x+1),A=o.getX(x+2);i=Ir(this,r,t,n,c,h,u,w,R,A),i&&(i.faceIndex=Math.floor(x/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(r))for(let m=0,_=f.length;m<_;m++){let x=f[m],y=r[x.materialIndex],w=Math.max(x.start,d.start),R=Math.min(l.count,Math.min(x.start+x.count,d.start+d.count));for(let A=w,E=R;A<E;A+=3){let S=A,I=A+1,P=A+2;i=Ir(this,y,t,n,c,h,u,S,I,P),i&&(i.faceIndex=Math.floor(A/3),i.face.materialIndex=x.materialIndex,e.push(i))}}else{let m=Math.max(0,d.start),_=Math.min(l.count,d.start+d.count);for(let x=m,y=_;x<y;x+=3){let w=x,R=x+1,A=x+2;i=Ir(this,r,t,n,c,h,u,w,R,A),i&&(i.faceIndex=Math.floor(x/3),e.push(i))}}}};function Mu(a,t,e,n,i,s,r,o){let l;if(t.side===Kc?l=n.intersectTriangle(r,s,i,!0,o):l=n.intersectTriangle(i,s,r,t.side===Yi,o),l===null)return null;Cr.copy(o),Cr.applyMatrix4(a.matrixWorld);let c=e.ray.origin.distanceTo(Cr);return c<e.near||c>e.far?null:{distance:c,point:Cr.clone(),object:a}}function Ir(a,t,e,n,i,s,r,o,l,c){a.getVertexPosition(o,Tr),a.getVertexPosition(l,Ar),a.getVertexPosition(c,Er);let h=Mu(a,t,e,n,Tr,Ar,Er,Sc);if(h){let u=new D;Gn.getBarycoord(Sc,Tr,Ar,Er,u),i&&(h.uv=Gn.getInterpolatedAttribute(i,o,l,c,u,new rt)),s&&(h.uv1=Gn.getInterpolatedAttribute(s,o,l,c,u,new rt)),r&&(h.normal=Gn.getInterpolatedAttribute(r,o,l,c,u,new D),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a:o,b:l,c,normal:new D,materialIndex:0};Gn.getNormal(Tr,Ar,Er,f.normal),h.face=f,h.barycoord=u}return h}var Fe=class a extends jt{constructor(t=1,e=1,n=1,i=1,s=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:s,depthSegments:r};let o=this;i=Math.floor(i),s=Math.floor(s),r=Math.floor(r);let l=[],c=[],h=[],u=[],f=0,d=0;m("z","y","x",-1,-1,n,e,t,r,s,0),m("z","y","x",1,-1,n,e,-t,r,s,1),m("x","z","y",1,1,t,n,e,i,r,2),m("x","z","y",1,-1,t,n,-e,i,r,3),m("x","y","z",1,-1,t,e,n,i,s,4),m("x","y","z",-1,-1,t,e,-n,i,s,5),this.setIndex(l),this.setAttribute("position",new Lt(c,3)),this.setAttribute("normal",new Lt(h,3)),this.setAttribute("uv",new Lt(u,2));function m(_,x,y,w,R,A,E,S,I,P,z){let V=A/I,j=E/P,Y=A/2,W=E/2,U=S/2,B=I+1,$=P+1,K=0,lt=0,ut=new D;for(let ct=0;ct<$;ct++){let nt=ct*j-W;for(let kt=0;kt<B;kt++){let Tt=kt*V-Y;ut[_]=Tt*w,ut[x]=nt*R,ut[y]=U,c.push(ut.x,ut.y,ut.z),ut[_]=0,ut[x]=0,ut[y]=S>0?1:-1,h.push(ut.x,ut.y,ut.z),u.push(kt/I),u.push(1-ct/P),K+=1}}for(let ct=0;ct<P;ct++)for(let nt=0;nt<I;nt++){let kt=f+nt+B*ct,Tt=f+nt+B*(ct+1),It=f+(nt+1)+B*(ct+1),Gt=f+(nt+1)+B*ct;l.push(kt,Tt,Gt),l.push(Tt,It,Gt),lt+=6}o.addGroup(d,lt,z),d+=lt,f+=K}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function nh(a){let t={};for(let e in a){t[e]={};for(let n in a[e]){let i=a[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function _e(a){let t={};for(let e=0;e<a.length;e++){let n=nh(a[e]);for(let i in n)t[i]=n[i]}return t}var Ns=class extends Ot{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ft,this.projectionMatrix=new ft,this.projectionMatrixInverse=new ft,this.coordinateSystem=Wn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Hn=new D,wc=new rt,Tc=new rt,pi=class extends Ns{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Ki*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Es*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ki*2*Math.atan(Math.tan(Es*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Hn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Hn.x,Hn.y).multiplyScalar(-t/Hn.z),Hn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Hn.x,Hn.y).multiplyScalar(-t/Hn.z)}getViewSize(t,e){return this.getViewBounds(t,wc,Tc),e.subVectors(Tc,wc)}setViewOffset(t,e,n,i,s,r){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Es*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,s=-.5*i,r=this.view;if(this.view!==null&&this.view.enabled){let l=r.fullWidth,c=r.fullHeight;s+=r.offsetX*i/l,e-=r.offsetY*n/c,i*=r.width/l,n*=r.height/c}let o=this.filmOffset;o!==0&&(s+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var yt=class extends Ot{constructor(){super(),this.isGroup=!0,this.type="Group"}};var Ji=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Wr,this.updateRanges=[],this.version=0,this.uuid=Ue()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,s=this.stride;i<s;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ue()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ue()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},me=new D,$i=class a{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)me.fromBufferAttribute(this,e),me.applyMatrix4(t),this.setXYZ(e,me.x,me.y,me.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)me.fromBufferAttribute(this,e),me.applyNormalMatrix(t),this.setXYZ(e,me.x,me.y,me.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)me.fromBufferAttribute(this,e),me.transformDirection(t),this.setXYZ(e,me.x,me.y,me.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=Ke(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Ct(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=Ct(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=Ct(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=Ct(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=Ct(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=Ke(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=Ke(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=Ke(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=Ke(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=Ct(e,this.array),n=Ct(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=Ct(e,this.array),n=Ct(n,this.array),i=Ct(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=Ct(e,this.array),n=Ct(n,this.array),i=Ct(i,this.array),s=Ct(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=s,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[i+s])}return new $t(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new a(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[i+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}};var Ac=new D,Ec=new he,Rc=new he,bu=new D,Cc=new ft,Pr=new D,ha=new Me,Ic=new ft,ua=new di,Us=class extends Ut{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=wa,this.bindMatrix=new ft,this.bindMatrixInverse=new ft,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new xe),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,Pr),this.boundingBox.expandByPoint(Pr)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Me),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,Pr),this.boundingSphere.expandByPoint(Pr)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}raycast(t,e){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ha.copy(this.boundingSphere),ha.applyMatrix4(i),t.ray.intersectsSphere(ha)!==!1&&(Ic.copy(i).invert(),ua.copy(t.ray).applyMatrix4(Ic),!(this.boundingBox!==null&&ua.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,ua)))}getVertexPosition(t,e){return super.getVertexPosition(t,e),this.applyBoneTransform(t,e),e}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new he,e=this.geometry.attributes.skinWeight;for(let n=0,i=e.count;n<i;n++){t.fromBufferAttribute(e,n);let s=1/t.manhattanLength();s!==1/0?t.multiplyScalar(s):t.set(1,0,0,0),e.setXYZW(n,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===wa?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Jc?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let n=this.skeleton,i=this.geometry;Ec.fromBufferAttribute(i.attributes.skinIndex,t),Rc.fromBufferAttribute(i.attributes.skinWeight,t),Ac.copy(e).applyMatrix4(this.bindMatrix),e.set(0,0,0);for(let s=0;s<4;s++){let r=Rc.getComponent(s);if(r!==0){let o=Ec.getComponent(s);Cc.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),e.addScaledVector(bu.copy(Ac).applyMatrix4(Cc),r)}}return e.applyMatrix4(this.bindMatrixInverse)}},ji=class extends Ot{constructor(){super(),this.isBone=!0,this.type="Bone"}},zs=class extends ze{constructor(t=null,e=1,n=1,i,s,r,o,l,c=Zi,h=Zi,u,f){super(null,r,o,l,c,h,i,s,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Pc=new ft,Su=new ft,Os=class a{constructor(t=[],e=[]){this.uuid=Ue(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new ft)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let n=new ft;this.bones[t]&&n.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&n.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let t=this.bones,e=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let s=0,r=t.length;s<r;s++){let o=t[s]?t[s].matrixWorld:Su;Pc.multiplyMatrices(o,e[s]),Pc.toArray(n,s*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new a(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let n=new zs(e,t,t,Ja,go);return n.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=n,this}getBoneByName(t){for(let e=0,n=this.bones.length;e<n;e++){let i=this.bones[e];if(i.name===t)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let n=0,i=t.bones.length;n<i;n++){let s=t.bones[n],r=e[s];r===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",s),r=new ji),this.bones.push(r),this.boneInverses.push(new ft().fromArray(t.boneInverses[n]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,n=this.boneInverses;for(let i=0,s=e.length;i<s;i++){let r=e[i];t.bones.push(r.uuid);let o=n[i];t.boneInverses.push(o.toArray())}return t}},qn=class extends $t{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Gi=new ft,Lc=new ft,Lr=[],Dc=new xe,wu=new ft,bs=new Ut,Ss=new Me,Ce=class extends Ut{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new qn(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,wu)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new xe),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Gi),Dc.copy(t.boundingBox).applyMatrix4(Gi),this.boundingBox.union(Dc)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Me),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Gi),Ss.copy(t.boundingSphere).applyMatrix4(Gi),this.boundingSphere.union(Ss)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,s=n.length+1,r=t*s+1;for(let o=0;o<n.length;o++)n[o]=i[r+o]}raycast(t,e){let n=this.matrixWorld,i=this.count;if(bs.geometry=this.geometry,bs.material=this.material,bs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ss.copy(this.boundingSphere),Ss.applyMatrix4(n),t.ray.intersectsSphere(Ss)!==!1))for(let s=0;s<i;s++){this.getMatrixAt(s,Gi),Lc.multiplyMatrices(n,Gi),bs.matrixWorld=Lc,bs.raycast(t,Lr);for(let r=0,o=Lr.length;r<o;r++){let l=Lr[r];l.instanceId=s,l.object=this,e.push(l)}Lr.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new qn(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new zs(new Float32Array(i*this.count),i,this.count,$c,go));let s=this.morphTexture.source.data.data,r=0;for(let c=0;c<n.length;c++)r+=n[c];let o=this.geometry.morphTargetsRelative?1:1-r,l=i*t;s[l]=o,s.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},fa=new D,Tu=new D,Au=new mt,vn=class{constructor(t=new D(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=fa.subVectors(n,e).cross(Tu.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(fa),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let s=-(t.start.dot(this.normal)+this.constant)/i;return s<0||s>1?null:e.copy(t.start).addScaledVector(n,s)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Au.getNormalMatrix(t),i=this.coplanarPoint(fa).applyMatrix4(t),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},oi=new Me,Eu=new rt(.5,.5),Dr=new D,jr=class{constructor(t=new vn,e=new vn,n=new vn,i=new vn,s=new vn,r=new vn){this.planes=[t,e,n,i,s,r]}set(t,e,n,i,s,r){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(s),o[5].copy(r),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Wn,n=!1){let i=this.planes,s=t.elements,r=s[0],o=s[1],l=s[2],c=s[3],h=s[4],u=s[5],f=s[6],d=s[7],m=s[8],_=s[9],x=s[10],y=s[11],w=s[12],R=s[13],A=s[14],E=s[15];if(i[0].setComponents(c-r,d-h,y-m,E-w).normalize(),i[1].setComponents(c+r,d+h,y+m,E+w).normalize(),i[2].setComponents(c+o,d+u,y+_,E+R).normalize(),i[3].setComponents(c-o,d-u,y-_,E-R).normalize(),n)i[4].setComponents(l,f,x,A).normalize(),i[5].setComponents(c-l,d-f,y-x,E-A).normalize();else if(i[4].setComponents(c-l,d-f,y-x,E-A).normalize(),e===Wn)i[5].setComponents(c+l,d+f,y+x,E+A).normalize();else if(e===Xr)i[5].setComponents(l,f,x,A).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),oi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),oi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(oi)}intersectsSprite(t){oi.center.set(0,0,0);let e=Eu.distanceTo(t.center);return oi.radius=.7071067811865476+e,oi.applyMatrix4(t.matrixWorld),this.intersectsSphere(oi)}intersectsSphere(t){let e=this.planes,n=t.center,i=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let i=e[n];if(Dr.x=i.normal.x>0?t.max.x:t.min.x,Dr.y=i.normal.y>0?t.max.y:t.min.y,Dr.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(Dr)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Yn=class extends Oe{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new pt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},Qr=new D,to=new D,Nc=new ft,ws=new di,Nr=new Me,da=new D,Uc=new D,mi=class extends Ot{constructor(t=new jt,e=new Yn){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let i=1,s=e.count;i<s;i++)Qr.fromBufferAttribute(e,i-1),to.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=Qr.distanceTo(to);t.setAttribute("lineDistance",new Lt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){let n=this.geometry,i=this.matrixWorld,s=t.params.Line.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Nr.copy(n.boundingSphere),Nr.applyMatrix4(i),Nr.radius+=s,t.ray.intersectsSphere(Nr)===!1)return;Nc.copy(i).invert(),ws.copy(t.ray).applyMatrix4(Nc);let o=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){let d=Math.max(0,r.start),m=Math.min(h.count,r.start+r.count);for(let _=d,x=m-1;_<x;_+=c){let y=h.getX(_),w=h.getX(_+1),R=Ur(this,t,ws,l,y,w,_);R&&e.push(R)}if(this.isLineLoop){let _=h.getX(m-1),x=h.getX(d),y=Ur(this,t,ws,l,_,x,m-1);y&&e.push(y)}}else{let d=Math.max(0,r.start),m=Math.min(f.count,r.start+r.count);for(let _=d,x=m-1;_<x;_+=c){let y=Ur(this,t,ws,l,_,_+1,_);y&&e.push(y)}if(this.isLineLoop){let _=Ur(this,t,ws,l,m-1,d,m-1);_&&e.push(_)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};function Ur(a,t,e,n,i,s,r){let o=a.geometry.attributes.position;if(Qr.fromBufferAttribute(o,i),to.fromBufferAttribute(o,s),e.distanceSqToSegment(Qr,to,da,Uc)>n)return;da.applyMatrix4(a.matrixWorld);let c=t.ray.origin.distanceTo(da);if(!(c<t.near||c>t.far))return{distance:c,point:Uc.clone().applyMatrix4(a.matrixWorld),index:r,face:null,faceIndex:null,barycoord:null,object:a}}var zc=new D,Oc=new D,gi=class extends mi{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let i=0,s=e.count;i<s;i+=2)zc.fromBufferAttribute(e,i),Oc.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+zc.distanceTo(Oc);t.setAttribute("lineDistance",new Lt(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Fs=class extends mi{constructor(t,e){super(t,e),this.isLineLoop=!0,this.type="LineLoop"}},Qi=class extends Oe{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new pt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Fc=new ft,Ra=new di,zr=new Me,Or=new D,Bs=class extends Ot{constructor(t=new jt,e=new Qi){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let n=this.geometry,i=this.matrixWorld,s=t.params.Points.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),zr.copy(n.boundingSphere),zr.applyMatrix4(i),zr.radius+=s,t.ray.intersectsSphere(zr)===!1)return;Fc.copy(i).invert(),Ra.copy(t.ray).applyMatrix4(Fc);let o=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){let f=Math.max(0,r.start),d=Math.min(c.count,r.start+r.count);for(let m=f,_=d;m<_;m++){let x=c.getX(m);Or.fromBufferAttribute(u,x),Bc(Or,x,l,i,t,e,this)}}else{let f=Math.max(0,r.start),d=Math.min(u.count,r.start+r.count);for(let m=f,_=d;m<_;m++)Or.fromBufferAttribute(u,m),Bc(Or,m,l,i,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};function Bc(a,t,e,n,i,s,r){let o=Ra.distanceSqToPoint(a);if(o<e){let l=new D;Ra.closestPointToPoint(a,l),l.applyMatrix4(n);let c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;s.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:r})}}var xi=class extends ze{constructor(t,e,n,i,s,r,o,l,c){super(t,e,n,i,s,r,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Zn=class a extends jt{constructor(t=1,e=1,n=1,i=32,s=1,r=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:l};let c=this;i=Math.floor(i),s=Math.floor(s);let h=[],u=[],f=[],d=[],m=0,_=[],x=n/2,y=0;w(),r===!1&&(t>0&&R(!0),e>0&&R(!1)),this.setIndex(h),this.setAttribute("position",new Lt(u,3)),this.setAttribute("normal",new Lt(f,3)),this.setAttribute("uv",new Lt(d,2));function w(){let A=new D,E=new D,S=0,I=(e-t)/n;for(let P=0;P<=s;P++){let z=[],V=P/s,j=V*(e-t)+t;for(let Y=0;Y<=i;Y++){let W=Y/i,U=W*l+o,B=Math.sin(U),$=Math.cos(U);E.x=j*B,E.y=-V*n+x,E.z=j*$,u.push(E.x,E.y,E.z),A.set(B,I,$).normalize(),f.push(A.x,A.y,A.z),d.push(W,1-V),z.push(m++)}_.push(z)}for(let P=0;P<i;P++)for(let z=0;z<s;z++){let V=_[z][P],j=_[z+1][P],Y=_[z+1][P+1],W=_[z][P+1];(t>0||z!==0)&&(h.push(V,j,W),S+=3),(e>0||z!==s-1)&&(h.push(j,Y,W),S+=3)}c.addGroup(y,S,0),y+=S}function R(A){let E=m,S=new rt,I=new D,P=0,z=A===!0?t:e,V=A===!0?1:-1;for(let Y=1;Y<=i;Y++)u.push(0,x*V,0),f.push(0,V,0),d.push(.5,.5),m++;let j=m;for(let Y=0;Y<=i;Y++){let U=Y/i*l+o,B=Math.cos(U),$=Math.sin(U);I.x=z*$,I.y=x*V,I.z=z*B,u.push(I.x,I.y,I.z),f.push(0,V,0),S.x=B*.5+.5,S.y=$*.5*V+.5,d.push(S.x,S.y),m++}for(let Y=0;Y<i;Y++){let W=E+Y,U=j+Y;A===!0?h.push(U,U+1,W):h.push(U+1,U,W),P+=3}c.addGroup(y,P,A===!0?1:2),y+=P}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var Ie=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,i=this.getPoint(0),s=0;e.push(0);for(let r=1;r<=t;r++)n=this.getPoint(r/t),s+=n.distanceTo(i),e.push(s),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),i=0,s=n.length,r;e?r=e:r=t*n[s-1];let o=0,l=s-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-r,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===r)return i/(s-1);let h=n[i],f=n[i+1]-h,d=(r-h)/f;return(i+d)/(s-1)}getTangent(t,e){let i=t-1e-4,s=t+1e-4;i<0&&(i=0),s>1&&(s=1);let r=this.getPoint(i),o=this.getPoint(s),l=e||(r.isVector2?new rt:new D);return l.copy(o).sub(r).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new D,i=[],s=[],r=[],o=new D,l=new ft;for(let d=0;d<=t;d++){let m=d/t;i[d]=this.getTangentAt(m,new D)}s[0]=new D,r[0]=new D;let c=Number.MAX_VALUE,h=Math.abs(i[0].x),u=Math.abs(i[0].y),f=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),f<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),s[0].crossVectors(i[0],o),r[0].crossVectors(i[0],s[0]);for(let d=1;d<=t;d++){if(s[d]=s[d-1].clone(),r[d]=r[d-1].clone(),o.crossVectors(i[d-1],i[d]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(_t(i[d-1].dot(i[d]),-1,1));s[d].applyMatrix4(l.makeRotationAxis(o,m))}r[d].crossVectors(i[d],s[d])}if(e===!0){let d=Math.acos(_t(s[0].dot(s[t]),-1,1));d/=t,i[0].dot(o.crossVectors(s[0],s[t]))>0&&(d=-d);for(let m=1;m<=t;m++)s[m].applyMatrix4(l.makeRotationAxis(i[m],d*m)),r[m].crossVectors(i[m],s[m])}return{tangents:i,normals:s,binormals:r}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},ts=class extends Ie{constructor(t=0,e=0,n=1,i=1,s=0,r=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=s,this.aEndAngle=r,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new rt){let n=e,i=Math.PI*2,s=this.aEndAngle-this.aStartAngle,r=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=i;for(;s>i;)s-=i;s<Number.EPSILON&&(r?s=0:s=i),this.aClockwise===!0&&!r&&(s===i?s=-i:s=s-i);let o=this.aStartAngle+t*s,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,d=c-this.aY;l=f*h-d*u+this.aX,c=f*u+d*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},eo=class extends ts{constructor(t,e,n,i,s,r){super(t,e,n,n,i,s,r),this.isArcCurve=!0,this.type="ArcCurve"}};function nl(){let a=0,t=0,e=0,n=0;function i(s,r,o,l){a=s,t=o,e=-3*s+3*r-2*o-l,n=2*s-2*r+o+l}return{initCatmullRom:function(s,r,o,l,c){i(r,o,c*(o-s),c*(l-r))},initNonuniformCatmullRom:function(s,r,o,l,c,h,u){let f=(r-s)/c-(o-s)/(c+h)+(o-r)/h,d=(o-r)/h-(l-r)/(h+u)+(l-o)/u;f*=h,d*=h,i(r,o,f,d)},calc:function(s){let r=s*s,o=r*s;return a+t*s+e*r+n*o}}}var Fr=new D,pa=new nl,ma=new nl,ga=new nl,no=class extends Ie{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new D){let n=e,i=this.points,s=i.length,r=(s-(this.closed?0:1))*t,o=Math.floor(r),l=r-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/s)+1)*s:l===0&&o===s-1&&(o=s-2,l=1);let c,h;this.closed||o>0?c=i[(o-1)%s]:(Fr.subVectors(i[0],i[1]).add(i[0]),c=Fr);let u=i[o%s],f=i[(o+1)%s];if(this.closed||o+2<s?h=i[(o+2)%s]:(Fr.subVectors(i[s-1],i[s-2]).add(i[s-1]),h=Fr),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(u),d),_=Math.pow(u.distanceToSquared(f),d),x=Math.pow(f.distanceToSquared(h),d);_<1e-4&&(_=1),m<1e-4&&(m=_),x<1e-4&&(x=_),pa.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,m,_,x),ma.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,m,_,x),ga.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,m,_,x)}else this.curveType==="catmullrom"&&(pa.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),ma.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),ga.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return n.set(pa.calc(l),ma.calc(l),ga.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new D().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function kc(a,t,e,n,i){let s=(n-t)*.5,r=(i-e)*.5,o=a*a,l=a*o;return(2*e-2*n+s+r)*l+(-3*e+3*n-2*s-r)*o+s*a+e}function Ru(a,t){let e=1-a;return e*e*t}function Cu(a,t){return 2*(1-a)*a*t}function Iu(a,t){return a*a*t}function Cs(a,t,e,n){return Ru(a,t)+Cu(a,e)+Iu(a,n)}function Pu(a,t){let e=1-a;return e*e*e*t}function Lu(a,t){let e=1-a;return 3*e*e*a*t}function Du(a,t){return 3*(1-a)*a*a*t}function Nu(a,t){return a*a*a*t}function Is(a,t,e,n,i){return Pu(a,t)+Lu(a,e)+Du(a,n)+Nu(a,i)}var ks=class extends Ie{constructor(t=new rt,e=new rt,n=new rt,i=new rt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new rt){let n=e,i=this.v0,s=this.v1,r=this.v2,o=this.v3;return n.set(Is(t,i.x,s.x,r.x,o.x),Is(t,i.y,s.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},io=class extends Ie{constructor(t=new D,e=new D,n=new D,i=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new D){let n=e,i=this.v0,s=this.v1,r=this.v2,o=this.v3;return n.set(Is(t,i.x,s.x,r.x,o.x),Is(t,i.y,s.y,r.y,o.y),Is(t,i.z,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Vs=class extends Ie{constructor(t=new rt,e=new rt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new rt){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new rt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},so=class extends Ie{constructor(t=new D,e=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new D){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new D){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Hs=class extends Ie{constructor(t=new rt,e=new rt,n=new rt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new rt){let n=e,i=this.v0,s=this.v1,r=this.v2;return n.set(Cs(t,i.x,s.x,r.x),Cs(t,i.y,s.y,r.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ro=class extends Ie{constructor(t=new D,e=new D,n=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new D){let n=e,i=this.v0,s=this.v1,r=this.v2;return n.set(Cs(t,i.x,s.x,r.x),Cs(t,i.y,s.y,r.y),Cs(t,i.z,s.z,r.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Gs=class extends Ie{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new rt){let n=e,i=this.points,s=(i.length-1)*t,r=Math.floor(s),o=s-r,l=i[r===0?r:r-1],c=i[r],h=i[r>i.length-2?i.length-1:r+1],u=i[r>i.length-3?i.length-1:r+2];return n.set(kc(o,l.x,c.x,h.x,u.x),kc(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new rt().fromArray(i))}return this}},Vc=Object.freeze({__proto__:null,ArcCurve:eo,CatmullRomCurve3:no,CubicBezierCurve:ks,CubicBezierCurve3:io,EllipseCurve:ts,LineCurve:Vs,LineCurve3:so,QuadraticBezierCurve:Hs,QuadraticBezierCurve3:ro,SplineCurve:Gs}),oo=class extends Ie{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Vc[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),i=this.getCurveLengths(),s=0;for(;s<i.length;){if(i[s]>=n){let r=i[s]-n,o=this.curves[s],l=o.getLength(),c=l===0?0:1-r/l;return o.getPointAt(c,e)}s++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let i=0,s=this.curves;i<s.length;i++){let r=s[i],o=r.isEllipseCurve?t*2:r.isLineCurve||r.isLineCurve3?1:r.isSplineCurve?t*r.points.length:t,l=r.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let i=t.curves[e];this.curves.push(new Vc[i.type]().fromJSON(i))}return this}},Ws=class extends oo{constructor(t){super(),this.type="Path",this.currentPoint=new rt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new Vs(this.currentPoint.clone(),new rt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){let s=new Hs(this.currentPoint.clone(),new rt(t,e),new rt(n,i));return this.curves.push(s),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,s,r){let o=new ks(this.currentPoint.clone(),new rt(t,e),new rt(n,i),new rt(s,r));return this.curves.push(o),this.currentPoint.set(s,r),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new Gs(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,s,r){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,i,s,r),this}absarc(t,e,n,i,s,r){return this.absellipse(t,e,n,n,i,s,r),this}ellipse(t,e,n,i,s,r,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,i,s,r,o,l),this}absellipse(t,e,n,i,s,r,o,l){let c=new ts(t,e,n,i,s,r,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},es=class extends Ws{constructor(t){super(t),this.uuid=Ue(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,i=this.holes.length;n<i;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let i=t.holes[e];this.holes.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let i=this.holes[e];t.holes.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let i=t.holes[e];this.holes.push(new Ws().fromJSON(i))}return this}};function Uu(a,t,e=2){let n=t&&t.length,i=n?t[0]*e:a.length,s=ih(a,0,i,e,!0),r=[];if(!s||s.next===s.prev)return r;let o,l,c;if(n&&(s=ku(a,t,s,e)),a.length>80*e){o=1/0,l=1/0;let h=-1/0,u=-1/0;for(let f=e;f<i;f+=e){let d=a[f],m=a[f+1];d<o&&(o=d),m<l&&(l=m),d>h&&(h=d),m>u&&(u=m)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return Xs(s,r,e,o,l,c,0),r}function ih(a,t,e,n,i){let s;if(i===$u(a,t,e,n)>0)for(let r=t;r<e;r+=n)s=Hc(r/n|0,a[r],a[r+1],s);else for(let r=e-n;r>=t;r-=n)s=Hc(r/n|0,a[r],a[r+1],s);return s&&ns(s,s.next)&&(Ys(s),s=s.next),s}function _i(a,t){if(!a)return a;t||(t=a);let e=a,n;do if(n=!1,!e.steiner&&(ns(e,e.next)||Ht(e.prev,e,e.next)===0)){if(Ys(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Xs(a,t,e,n,i,s,r){if(!a)return;!r&&s&&Xu(a,n,i,s);let o=a;for(;a.prev!==a.next;){let l=a.prev,c=a.next;if(s?Ou(a,n,i,s):zu(a)){t.push(l.i,a.i,c.i),Ys(a),a=c.next,o=c.next;continue}if(a=c,a===o){r?r===1?(a=Fu(_i(a),t),Xs(a,t,e,n,i,s,2)):r===2&&Bu(a,t,e,n,i,s):Xs(_i(a),t,e,n,i,s,1);break}}}function zu(a){let t=a.prev,e=a,n=a.next;if(Ht(t,e,n)>=0)return!1;let i=t.x,s=e.x,r=n.x,o=t.y,l=e.y,c=n.y,h=Math.min(i,s,r),u=Math.min(o,l,c),f=Math.max(i,s,r),d=Math.max(o,l,c),m=n.next;for(;m!==t;){if(m.x>=h&&m.x<=f&&m.y>=u&&m.y<=d&&As(i,o,s,l,r,c,m.x,m.y)&&Ht(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function Ou(a,t,e,n){let i=a.prev,s=a,r=a.next;if(Ht(i,s,r)>=0)return!1;let o=i.x,l=s.x,c=r.x,h=i.y,u=s.y,f=r.y,d=Math.min(o,l,c),m=Math.min(h,u,f),_=Math.max(o,l,c),x=Math.max(h,u,f),y=Ca(d,m,t,e,n),w=Ca(_,x,t,e,n),R=a.prevZ,A=a.nextZ;for(;R&&R.z>=y&&A&&A.z<=w;){if(R.x>=d&&R.x<=_&&R.y>=m&&R.y<=x&&R!==i&&R!==r&&As(o,h,l,u,c,f,R.x,R.y)&&Ht(R.prev,R,R.next)>=0||(R=R.prevZ,A.x>=d&&A.x<=_&&A.y>=m&&A.y<=x&&A!==i&&A!==r&&As(o,h,l,u,c,f,A.x,A.y)&&Ht(A.prev,A,A.next)>=0))return!1;A=A.nextZ}for(;R&&R.z>=y;){if(R.x>=d&&R.x<=_&&R.y>=m&&R.y<=x&&R!==i&&R!==r&&As(o,h,l,u,c,f,R.x,R.y)&&Ht(R.prev,R,R.next)>=0)return!1;R=R.prevZ}for(;A&&A.z<=w;){if(A.x>=d&&A.x<=_&&A.y>=m&&A.y<=x&&A!==i&&A!==r&&As(o,h,l,u,c,f,A.x,A.y)&&Ht(A.prev,A,A.next)>=0)return!1;A=A.nextZ}return!0}function Fu(a,t){let e=a;do{let n=e.prev,i=e.next.next;!ns(n,i)&&rh(n,e,e.next,i)&&qs(n,i)&&qs(i,n)&&(t.push(n.i,e.i,i.i),Ys(e),Ys(e.next),e=a=i),e=e.next}while(e!==a);return _i(e)}function Bu(a,t,e,n,i,s){let r=a;do{let o=r.next.next;for(;o!==r.prev;){if(r.i!==o.i&&Zu(r,o)){let l=oh(r,o);r=_i(r,r.next),l=_i(l,l.next),Xs(r,t,e,n,i,s,0),Xs(l,t,e,n,i,s,0);return}o=o.next}r=r.next}while(r!==a)}function ku(a,t,e,n){let i=[];for(let s=0,r=t.length;s<r;s++){let o=t[s]*n,l=s<r-1?t[s+1]*n:a.length,c=ih(a,o,l,n,!1);c===c.next&&(c.steiner=!0),i.push(Yu(c))}i.sort(Vu);for(let s=0;s<i.length;s++)e=Hu(i[s],e);return e}function Vu(a,t){let e=a.x-t.x;if(e===0&&(e=a.y-t.y,e===0)){let n=(a.next.y-a.y)/(a.next.x-a.x),i=(t.next.y-t.y)/(t.next.x-t.x);e=n-i}return e}function Hu(a,t){let e=Gu(a,t);if(!e)return t;let n=oh(e,a);return _i(n,n.next),_i(e,e.next)}function Gu(a,t){let e=t,n=a.x,i=a.y,s=-1/0,r;if(ns(a,e))return e;do{if(ns(a,e.next))return e.next;if(i<=e.y&&i>=e.next.y&&e.next.y!==e.y){let u=e.x+(i-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=n&&u>s&&(s=u,r=e.x<e.next.x?e:e.next,u===n))return r}e=e.next}while(e!==t);if(!r)return null;let o=r,l=r.x,c=r.y,h=1/0;e=r;do{if(n>=e.x&&e.x>=l&&n!==e.x&&sh(i<c?n:s,i,l,c,i<c?s:n,i,e.x,e.y)){let u=Math.abs(i-e.y)/(n-e.x);qs(e,a)&&(u<h||u===h&&(e.x>r.x||e.x===r.x&&Wu(r,e)))&&(r=e,h=u)}e=e.next}while(e!==o);return r}function Wu(a,t){return Ht(a.prev,a,t.prev)<0&&Ht(t.next,a,a.next)<0}function Xu(a,t,e,n){let i=a;do i.z===0&&(i.z=Ca(i.x,i.y,t,e,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==a);i.prevZ.nextZ=null,i.prevZ=null,qu(i)}function qu(a){let t,e=1;do{let n=a,i;a=null;let s=null;for(t=0;n;){t++;let r=n,o=0;for(let c=0;c<e&&(o++,r=r.nextZ,!!r);c++);let l=e;for(;o>0||l>0&&r;)o!==0&&(l===0||!r||n.z<=r.z)?(i=n,n=n.nextZ,o--):(i=r,r=r.nextZ,l--),s?s.nextZ=i:a=i,i.prevZ=s,s=i;n=r}s.nextZ=null,e*=2}while(t>1);return a}function Ca(a,t,e,n,i){return a=(a-e)*i|0,t=(t-n)*i|0,a=(a|a<<8)&16711935,a=(a|a<<4)&252645135,a=(a|a<<2)&858993459,a=(a|a<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,a|t<<1}function Yu(a){let t=a,e=a;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==a);return e}function sh(a,t,e,n,i,s,r,o){return(i-r)*(t-o)>=(a-r)*(s-o)&&(a-r)*(n-o)>=(e-r)*(t-o)&&(e-r)*(s-o)>=(i-r)*(n-o)}function As(a,t,e,n,i,s,r,o){return!(a===r&&t===o)&&sh(a,t,e,n,i,s,r,o)}function Zu(a,t){return a.next.i!==t.i&&a.prev.i!==t.i&&!Ku(a,t)&&(qs(a,t)&&qs(t,a)&&Ju(a,t)&&(Ht(a.prev,a,t.prev)||Ht(a,t.prev,t))||ns(a,t)&&Ht(a.prev,a,a.next)>0&&Ht(t.prev,t,t.next)>0)}function Ht(a,t,e){return(t.y-a.y)*(e.x-t.x)-(t.x-a.x)*(e.y-t.y)}function ns(a,t){return a.x===t.x&&a.y===t.y}function rh(a,t,e,n){let i=kr(Ht(a,t,e)),s=kr(Ht(a,t,n)),r=kr(Ht(e,n,a)),o=kr(Ht(e,n,t));return!!(i!==s&&r!==o||i===0&&Br(a,e,t)||s===0&&Br(a,n,t)||r===0&&Br(e,a,n)||o===0&&Br(e,t,n))}function Br(a,t,e){return t.x<=Math.max(a.x,e.x)&&t.x>=Math.min(a.x,e.x)&&t.y<=Math.max(a.y,e.y)&&t.y>=Math.min(a.y,e.y)}function kr(a){return a>0?1:a<0?-1:0}function Ku(a,t){let e=a;do{if(e.i!==a.i&&e.next.i!==a.i&&e.i!==t.i&&e.next.i!==t.i&&rh(e,e.next,a,t))return!0;e=e.next}while(e!==a);return!1}function qs(a,t){return Ht(a.prev,a,a.next)<0?Ht(a,t,a.next)>=0&&Ht(a,a.prev,t)>=0:Ht(a,t,a.prev)<0||Ht(a,a.next,t)<0}function Ju(a,t){let e=a,n=!1,i=(a.x+t.x)/2,s=(a.y+t.y)/2;do e.y>s!=e.next.y>s&&e.next.y!==e.y&&i<(e.next.x-e.x)*(s-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==a);return n}function oh(a,t){let e=Ia(a.i,a.x,a.y),n=Ia(t.i,t.x,t.y),i=a.next,s=t.prev;return a.next=t,t.prev=a,e.next=i,i.prev=e,n.next=e,e.prev=n,s.next=n,n.prev=s,n}function Hc(a,t,e,n){let i=Ia(a,t,e);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function Ys(a){a.next.prev=a.prev,a.prev.next=a.next,a.prevZ&&(a.prevZ.nextZ=a.nextZ),a.nextZ&&(a.nextZ.prevZ=a.prevZ)}function Ia(a,t,e){return{i:a,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function $u(a,t,e,n){let i=0;for(let s=t,r=e-n;s<e;s+=n)i+=(a[r]-a[s])*(a[s+1]+a[r+1]),r=s;return i}var Pa=class{static triangulate(t,e,n=2){return Uu(t,e,n)}},qi=class a{static area(t){let e=t.length,n=0;for(let i=e-1,s=0;s<e;i=s++)n+=t[i].x*t[s].y-t[s].x*t[i].y;return n*.5}static isClockWise(t){return a.area(t)<0}static triangulateShape(t,e){let n=[],i=[],s=[];Gc(t),Wc(n,t);let r=t.length;e.forEach(Gc);for(let l=0;l<e.length;l++)i.push(r),r+=e[l].length,Wc(n,e[l]);let o=Pa.triangulate(n,i);for(let l=0;l<o.length;l+=3)s.push(o.slice(l,l+3));return s}};function Gc(a){let t=a.length;t>2&&a[t-1].equals(a[0])&&a.pop()}function Wc(a,t){for(let e=0;e<t.length;e++)a.push(t[e].x),a.push(t[e].y)}var oe=class a extends jt{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};let s=t/2,r=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,u=t/o,f=e/l,d=[],m=[],_=[],x=[];for(let y=0;y<h;y++){let w=y*f-r;for(let R=0;R<c;R++){let A=R*u-s;m.push(A,-w,0),_.push(0,0,1),x.push(R/o),x.push(1-y/l)}}for(let y=0;y<l;y++)for(let w=0;w<o;w++){let R=w+c*y,A=w+c*(y+1),E=w+1+c*(y+1),S=w+1+c*y;d.push(R,A,S),d.push(A,E,S)}this.setIndex(d),this.setAttribute("position",new Lt(m,3)),this.setAttribute("normal",new Lt(_,3)),this.setAttribute("uv",new Lt(x,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.width,t.height,t.widthSegments,t.heightSegments)}};var Zs=class a extends jt{constructor(t=new es([new rt(0,.5),new rt(-.5,-.5),new rt(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};let n=[],i=[],s=[],r=[],o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(n),this.setAttribute("position",new Lt(i,3)),this.setAttribute("normal",new Lt(s,3)),this.setAttribute("uv",new Lt(r,2));function c(h){let u=i.length/3,f=h.extractPoints(e),d=f.shape,m=f.holes;qi.isClockWise(d)===!1&&(d=d.reverse());for(let x=0,y=m.length;x<y;x++){let w=m[x];qi.isClockWise(w)===!0&&(m[x]=w.reverse())}let _=qi.triangulateShape(d,m);for(let x=0,y=m.length;x<y;x++){let w=m[x];d=d.concat(w)}for(let x=0,y=d.length;x<y;x++){let w=d[x];i.push(w.x,w.y,0),s.push(0,0,1),r.push(w.x,w.y)}for(let x=0,y=_.length;x<y;x++){let w=_[x],R=w[0]+u,A=w[1]+u,E=w[2]+u;n.push(R,A,E),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes;return ju(e,t)}static fromJSON(t,e){let n=[];for(let i=0,s=t.shapes.length;i<s;i++){let r=e[t.shapes[i]];n.push(r)}return new a(n,t.curveSegments)}};function ju(a,t){if(t.shapes=[],Array.isArray(a))for(let e=0,n=a.length;e<n;e++){let i=a[e];t.shapes.push(i.uuid)}else t.shapes.push(a.uuid);return t}var nn=class a extends jt{constructor(t=1,e=32,n=16,i=0,s=Math.PI*2,r=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:s,thetaStart:r,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(r+o,Math.PI),c=0,h=[],u=new D,f=new D,d=[],m=[],_=[],x=[];for(let y=0;y<=n;y++){let w=[],R=y/n,A=0;y===0&&r===0?A=.5/e:y===n&&l===Math.PI&&(A=-.5/e);for(let E=0;E<=e;E++){let S=E/e;u.x=-t*Math.cos(i+S*s)*Math.sin(r+R*o),u.y=t*Math.cos(r+R*o),u.z=t*Math.sin(i+S*s)*Math.sin(r+R*o),m.push(u.x,u.y,u.z),f.copy(u).normalize(),_.push(f.x,f.y,f.z),x.push(S+A,1-R),w.push(c++)}h.push(w)}for(let y=0;y<n;y++)for(let w=0;w<e;w++){let R=h[y][w+1],A=h[y][w],E=h[y+1][w],S=h[y+1][w+1];(y!==0||r>0)&&d.push(R,A,S),(y!==n-1||l<Math.PI)&&d.push(A,E,S)}this.setIndex(d),this.setAttribute("position",new Lt(m,3)),this.setAttribute("normal",new Lt(_,3)),this.setAttribute("uv",new Lt(x,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var $e=class extends Oe{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new pt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new pt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ja,this.normalScale=new rt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Je,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},be=class extends $e{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new rt(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return _t(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new pt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new pt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new pt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}};var is=class extends Oe{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new pt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new pt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ja,this.normalScale=new rt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Je,this.combine=Wa,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};function Vr(a,t){return!a||a.constructor===t?a:typeof t.BYTES_PER_ELEMENT=="number"?new t(a):Array.prototype.slice.call(a)}function Qu(a){return ArrayBuffer.isView(a)&&!(a instanceof DataView)}function tf(a){function t(i,s){return a[i]-a[s]}let e=a.length,n=new Array(e);for(let i=0;i!==e;++i)n[i]=i;return n.sort(t),n}function Xc(a,t,e){let n=a.length,i=new a.constructor(n);for(let s=0,r=0;r!==n;++s){let o=e[s]*t;for(let l=0;l!==t;++l)i[r++]=a[o+l]}return i}function ah(a,t,e,n){let i=1,s=a[0];for(;s!==void 0&&s[n]===void 0;)s=a[i++];if(s===void 0)return;let r=s[n];if(r!==void 0)if(Array.isArray(r))do r=s[n],r!==void 0&&(t.push(s.time),e.push(...r)),s=a[i++];while(s!==void 0);else if(r.toArray!==void 0)do r=s[n],r!==void 0&&(t.push(s.time),r.toArray(e,e.length)),s=a[i++];while(s!==void 0);else do r=s[n],r!==void 0&&(t.push(s.time),e.push(r)),s=a[i++];while(s!==void 0)}var Sn=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],s=e[n-1];t:{e:{let r;n:{i:if(!(t<i)){for(let o=n+2;;){if(i===void 0){if(t<s)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(s=i,i=e[++n],t<i)break e}r=e.length;break n}if(!(t>=s)){let o=e[1];t<o&&(n=2,s=o);for(let l=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=s,s=e[--n-1],t>=s)break e}r=n,n=0;break n}break t}for(;n<r;){let o=n+r>>>1;t<e[o]?r=o:n=o+1}if(i=e[n],s=e[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=t*i;for(let r=0;r!==i;++r)e[r]=n[s+r];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},ao=class extends Sn{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:ci,endingEnd:ci}}intervalChanged_(t,e,n){let i=this.parameterPositions,s=t-2,r=t+1,o=i[s],l=i[r];if(o===void 0)switch(this.getSettings_().endingStart){case hi:s=t,o=2*e-n;break;case Ds:s=i.length-2,o=e+i[s]-i[s+1];break;default:s=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case hi:r=t,l=2*n-e;break;case Ds:r=1,l=n+i[1]-i[0];break;default:r=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=s*h,this._offsetNext=r*h}interpolate_(t,e,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,m=(n-e)/(i-e),_=m*m,x=_*m,y=-f*x+2*f*_-f*m,w=(1+f)*x+(-1.5-2*f)*_+(-.5+f)*m+1,R=(-1-d)*x+(1.5+d)*_+.5*m,A=d*x-d*_;for(let E=0;E!==o;++E)s[E]=y*r[h+E]+w*r[c+E]+R*r[l+E]+A*r[u+E];return s}},Ks=class extends Sn{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(i-e),u=1-h;for(let f=0;f!==o;++f)s[f]=r[c+f]*u+r[l+f]*h;return s}},lo=class extends Sn{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},Se=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Vr(e,this.TimeBufferType),this.values=Vr(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Vr(t.times,Array),values:Vr(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new lo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Ks(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new ao(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case ui:e=this.InterpolantFactoryMethodDiscrete;break;case fi:e=this.InterpolantFactoryMethodLinear;break;case Hr:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ui;case this.InterpolantFactoryMethodLinear:return fi;case this.InterpolantFactoryMethodSmooth:return Hr}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t}return this}trim(t,e){let n=this.times,i=n.length,s=0,r=i-1;for(;s!==i&&n[s]<t;)++s;for(;r!==-1&&n[r]>e;)--r;if(++r,s!==0||r!==i){s>=r&&(r=Math.max(r,1),s=r-1);let o=this.getValueSize();this.times=n.slice(s,r),this.values=this.values.slice(s*o,r*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let r=null;for(let o=0;o!==s;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(r!==null&&r>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,r),t=!1;break}r=l}if(i!==void 0&&Qu(i))for(let o=0,l=i.length;o!==l;++o){let c=i[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===Hr,s=t.length-1,r=1;for(let o=1;o<s;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(i)l=!0;else{let u=o*n,f=u-n,d=u+n;for(let m=0;m!==n;++m){let _=e[u+m];if(_!==e[f+m]||_!==e[d+m]){l=!0;break}}}if(l){if(o!==r){t[r]=t[o];let u=o*n,f=r*n;for(let d=0;d!==n;++d)e[f+d]=e[u+d]}++r}}if(s>0){t[r]=t[s];for(let o=s*n,l=r*n,c=0;c!==n;++c)e[l+c]=e[o+c];++r}return r!==t.length?(this.times=t.slice(0,r),this.values=e.slice(0,r*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,i}};Se.prototype.ValueTypeName="";Se.prototype.TimeBufferType=Float32Array;Se.prototype.ValueBufferType=Float32Array;Se.prototype.DefaultInterpolation=fi;var wn=class extends Se{constructor(t,e,n){super(t,e,n)}};wn.prototype.ValueTypeName="bool";wn.prototype.ValueBufferType=Array;wn.prototype.DefaultInterpolation=ui;wn.prototype.InterpolantFactoryMethodLinear=void 0;wn.prototype.InterpolantFactoryMethodSmooth=void 0;var Js=class extends Se{constructor(t,e,n,i){super(t,e,n,i)}};Js.prototype.ValueTypeName="color";var sn=class extends Se{constructor(t,e,n,i){super(t,e,n,i)}};sn.prototype.ValueTypeName="number";var co=class extends Sn{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,l=(n-e)/(i-e),c=t*o;for(let h=c+o;c!==h;c+=4)Jt.slerpFlat(s,0,r,c-o,r,c,l);return s}},rn=class extends Se{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new co(this.times,this.values,this.getValueSize(),t)}};rn.prototype.ValueTypeName="quaternion";rn.prototype.InterpolantFactoryMethodSmooth=void 0;var Tn=class extends Se{constructor(t,e,n){super(t,e,n)}};Tn.prototype.ValueTypeName="string";Tn.prototype.ValueBufferType=Array;Tn.prototype.DefaultInterpolation=ui;Tn.prototype.InterpolantFactoryMethodLinear=void 0;Tn.prototype.InterpolantFactoryMethodSmooth=void 0;var on=class extends Se{constructor(t,e,n,i){super(t,e,n,i)}};on.prototype.ValueTypeName="vector";var yi=class{constructor(t="",e=-1,n=[],i=yo){this.name=t,this.tracks=n,this.duration=e,this.blendMode=i,this.uuid=Ue(),this.userData={},this.duration<0&&this.resetDuration()}static parse(t){let e=[],n=t.tracks,i=1/(t.fps||1);for(let r=0,o=n.length;r!==o;++r)e.push(nf(n[r]).scale(i));let s=new this(t.name,t.duration,e,t.blendMode);return s.uuid=t.uuid,s.userData=JSON.parse(t.userData||"{}"),s}static toJSON(t){let e=[],n=t.tracks,i={name:t.name,duration:t.duration,tracks:e,uuid:t.uuid,blendMode:t.blendMode,userData:JSON.stringify(t.userData)};for(let s=0,r=n.length;s!==r;++s)e.push(Se.toJSON(n[s]));return i}static CreateFromMorphTargetSequence(t,e,n,i){let s=e.length,r=[];for(let o=0;o<s;o++){let l=[],c=[];l.push((o+s-1)%s,o,(o+1)%s),c.push(0,1,0);let h=tf(l);l=Xc(l,1,h),c=Xc(c,1,h),!i&&l[0]===0&&(l.push(s),c.push(c[0])),r.push(new sn(".morphTargetInfluences["+e[o].name+"]",l,c).scale(1/n))}return new this(t,-1,r)}static findByName(t,e){let n=t;if(!Array.isArray(t)){let i=t;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===e)return n[i];return null}static CreateClipsFromMorphTargetSequences(t,e,n){let i={},s=/^([\w-]*?)([\d]+)$/;for(let o=0,l=t.length;o<l;o++){let c=t[o],h=c.name.match(s);if(h&&h.length>1){let u=h[1],f=i[u];f||(i[u]=f=[]),f.push(c)}}let r=[];for(let o in i)r.push(this.CreateFromMorphTargetSequence(o,i[o],e,n));return r}static parseAnimation(t,e){if(console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"),!t)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let n=function(u,f,d,m,_){if(d.length!==0){let x=[],y=[];ah(d,x,y,m),x.length!==0&&_.push(new u(f,x,y))}},i=[],s=t.name||"default",r=t.fps||30,o=t.blendMode,l=t.length||-1,c=t.hierarchy||[];for(let u=0;u<c.length;u++){let f=c[u].keys;if(!(!f||f.length===0))if(f[0].morphTargets){let d={},m;for(m=0;m<f.length;m++)if(f[m].morphTargets)for(let _=0;_<f[m].morphTargets.length;_++)d[f[m].morphTargets[_]]=-1;for(let _ in d){let x=[],y=[];for(let w=0;w!==f[m].morphTargets.length;++w){let R=f[m];x.push(R.time),y.push(R.morphTarget===_?1:0)}i.push(new sn(".morphTargetInfluence["+_+"]",x,y))}l=d.length*r}else{let d=".bones["+e[u].name+"]";n(on,d+".position",f,"pos",i),n(rn,d+".quaternion",f,"rot",i),n(on,d+".scale",f,"scl",i)}}return i.length===0?null:new this(s,l,i,o)}resetDuration(){let t=this.tracks,e=0;for(let n=0,i=t.length;n!==i;++n){let s=this.tracks[n];e=Math.max(e,s.times[s.times.length-1])}return this.duration=e,this}trim(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].trim(0,this.duration);return this}validate(){let t=!0;for(let e=0;e<this.tracks.length;e++)t=t&&this.tracks[e].validate();return t}optimize(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].optimize();return this}clone(){let t=[];for(let n=0;n<this.tracks.length;n++)t.push(this.tracks[n].clone());let e=new this.constructor(this.name,this.duration,t,this.blendMode);return e.userData=JSON.parse(JSON.stringify(this.userData)),e}toJSON(){return this.constructor.toJSON(this)}};function ef(a){switch(a.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return sn;case"vector":case"vector2":case"vector3":case"vector4":return on;case"color":return Js;case"quaternion":return rn;case"bool":case"boolean":return wn;case"string":return Tn}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+a)}function nf(a){if(a.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let t=ef(a.type);if(a.times===void 0){let e=[],n=[];ah(a.keys,e,n,"value"),a.times=e,a.values=n}return t.parse!==void 0?t.parse(a):new t(a.name,a.times,a.values,a.interpolation)}var en={enabled:!1,files:{},add:function(a,t){this.enabled!==!1&&(this.files[a]=t)},get:function(a){if(this.enabled!==!1)return this.files[a]},remove:function(a){delete this.files[a]},clear:function(){this.files={}}},ho=class{constructor(t,e,n){let i=this,s=!1,r=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.abortController=new AbortController,this.itemStart=function(h){o++,s===!1&&i.onStart!==void 0&&i.onStart(h,r,o),s=!0},this.itemEnd=function(h){r++,i.onProgress!==void 0&&i.onProgress(h,r,o),r===o&&(s=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],m=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return m}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},lh=new ho,an=class{constructor(t){this.manager=t!==void 0?t:lh,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,s){n.load(t,i,e,s)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};an.DEFAULT_MATERIAL_NAME="__DEFAULT";var yn={},La=class extends Error{constructor(t,e){super(t),this.response=e}},ss=class extends an{constructor(t){super(t),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(t,e,n,i){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let s=en.get(`file:${t}`);if(s!==void 0)return this.manager.itemStart(t),setTimeout(()=>{e&&e(s),this.manager.itemEnd(t)},0),s;if(yn[t]!==void 0){yn[t].push({onLoad:e,onProgress:n,onError:i});return}yn[t]=[],yn[t].push({onLoad:e,onProgress:n,onError:i});let r=new Request(t,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(r).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=yn[t],u=c.body.getReader(),f=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),d=f?parseInt(f):0,m=d!==0,_=0,x=new ReadableStream({start(y){w();function w(){u.read().then(({done:R,value:A})=>{if(R)y.close();else{_+=A.byteLength;let E=new ProgressEvent("progress",{lengthComputable:m,loaded:_,total:d});for(let S=0,I=h.length;S<I;S++){let P=h[S];P.onProgress&&P.onProgress(E)}y.enqueue(A),w()}},R=>{y.error(R)})}}});return new Response(x)}else throw new La(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o==="")return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(o),f=u&&u[1]?u[1].toLowerCase():void 0,d=new TextDecoder(f);return c.arrayBuffer().then(m=>d.decode(m))}}}).then(c=>{en.add(`file:${t}`,c);let h=yn[t];delete yn[t];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onLoad&&d.onLoad(c)}}).catch(c=>{let h=yn[t];if(h===void 0)throw this.manager.itemError(t),c;delete yn[t];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onError&&d.onError(c)}this.manager.itemError(t)}).finally(()=>{this.manager.itemEnd(t)}),this.manager.itemStart(t)}setResponseType(t){return this.responseType=t,this}setMimeType(t){return this.mimeType=t,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Wi=new WeakMap,uo=class extends an{constructor(t){super(t)}load(t,e,n,i){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let s=this,r=en.get(`image:${t}`);if(r!==void 0){if(r.complete===!0)s.manager.itemStart(t),setTimeout(function(){e&&e(r),s.manager.itemEnd(t)},0);else{let u=Wi.get(r);u===void 0&&(u=[],Wi.set(r,u)),u.push({onLoad:e,onError:i})}return r}let o=qr("img");function l(){h(),e&&e(this);let u=Wi.get(this)||[];for(let f=0;f<u.length;f++){let d=u[f];d.onLoad&&d.onLoad(this)}Wi.delete(this),s.manager.itemEnd(t)}function c(u){h(),i&&i(u),en.remove(`image:${t}`);let f=Wi.get(this)||[];for(let d=0;d<f.length;d++){let m=f[d];m.onError&&m.onError(u)}Wi.delete(this),s.manager.itemError(t),s.manager.itemEnd(t)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),en.add(`image:${t}`,o),s.manager.itemStart(t),o.src=t,o}};var vi=class extends an{constructor(t){super(t)}load(t,e,n,i){let s=new ze,r=new uo(this.manager);return r.setCrossOrigin(this.crossOrigin),r.setPath(this.path),r.load(t,function(o){s.image=o,s.needsUpdate=!0,e!==void 0&&e(s)},n,i),s}},rs=class extends Ot{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new pt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}};var xa=new ft,qc=new D,Yc=new D,$s=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new rt(512,512),this.mapType=Ka,this.map=null,this.mapPass=null,this.matrix=new ft,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new jr,this._frameExtents=new rt(1,1),this._viewportCount=1,this._viewports=[new he(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;qc.setFromMatrixPosition(t.matrixWorld),e.position.copy(qc),Yc.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Yc),e.updateMatrixWorld(),xa.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(xa,e.coordinateSystem,e.reversedDepth),e.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(xa)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Da=class extends $s{constructor(){super(new pi(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(t){let e=this.camera,n=Ki*2*t.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,s=t.distance||e.far;(n!==e.fov||i!==e.aspect||s!==e.far)&&(e.fov=n,e.aspect=i,e.far=s,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this}},js=class extends rs{constructor(t,e,n=0,i=Math.PI/3,s=0,r=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Ot.DEFAULT_UP),this.updateMatrix(),this.target=new Ot,this.distance=n,this.angle=i,this.penumbra=s,this.decay=r,this.map=null,this.shadow=new Da}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}},Zc=new ft,Ts=new D,_a=new D,Na=class extends $s{constructor(){super(new pi(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new rt(4,2),this._viewportCount=6,this._viewports=[new he(2,1,1,1),new he(0,1,1,1),new he(3,1,1,1),new he(1,1,1,1),new he(3,0,1,1),new he(1,0,1,1)],this._cubeDirections=[new D(1,0,0),new D(-1,0,0),new D(0,0,1),new D(0,0,-1),new D(0,1,0),new D(0,-1,0)],this._cubeUps=[new D(0,1,0),new D(0,1,0),new D(0,1,0),new D(0,1,0),new D(0,0,1),new D(0,0,-1)]}updateMatrices(t,e=0){let n=this.camera,i=this.matrix,s=t.distance||n.far;s!==n.far&&(n.far=s,n.updateProjectionMatrix()),Ts.setFromMatrixPosition(t.matrixWorld),n.position.copy(Ts),_a.copy(n.position),_a.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(_a),n.updateMatrixWorld(),i.makeTranslation(-Ts.x,-Ts.y,-Ts.z),Zc.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Zc,n.coordinateSystem,n.reversedDepth)}},Qs=class extends rs{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new Na}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}},os=class extends Ns{constructor(t=-1,e=1,n=1,i=-1,s=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=s,this.far=r,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,s,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,s=n-t,r=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,r=s+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,r,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Ua=class extends $s{constructor(){super(new os(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},tr=class extends rs{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ot.DEFAULT_UP),this.updateMatrix(),this.target=new Ot,this.shadow=new Ua}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var An=class{static extractUrlBase(t){let e=t.lastIndexOf("/");return e===-1?"./":t.slice(0,e+1)}static resolveURL(t,e){return typeof t!="string"||t===""?"":(/^https?:\/\//i.test(e)&&/^\//.test(t)&&(e=e.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(t)||/^data:.*,.*$/i.test(t)||/^blob:.*$/i.test(t)?t:e+t)}};var ya=new WeakMap,er=class extends an{constructor(t){super(t),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(t){return this.options=t,this}load(t,e,n,i){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let s=this,r=en.get(`image-bitmap:${t}`);if(r!==void 0){if(s.manager.itemStart(t),r.then){r.then(c=>{if(ya.has(r)===!0)i&&i(ya.get(r)),s.manager.itemError(t),s.manager.itemEnd(t);else return e&&e(c),s.manager.itemEnd(t),c});return}return setTimeout(function(){e&&e(r),s.manager.itemEnd(t)},0),r}let o={};o.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",o.headers=this.requestHeader,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(t,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign(s.options,{colorSpaceConversion:"none"}))}).then(function(c){return en.add(`image-bitmap:${t}`,c),e&&e(c),s.manager.itemEnd(t),c}).catch(function(c){i&&i(c),ya.set(l,c),en.remove(`image-bitmap:${t}`),s.manager.itemError(t),s.manager.itemEnd(t)});en.add(`image-bitmap:${t}`,l),s.manager.itemStart(t)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var fo=class{constructor(t,e,n){this.binding=t,this.valueSize=n;let i,s,r;switch(e){case"quaternion":i=this._slerp,s=this._slerpAdditive,r=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":i=this._select,s=this._select,r=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:i=this._lerp,s=this._lerpAdditive,r=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=i,this._mixBufferRegionAdditive=s,this._setIdentity=r,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(t,e){let n=this.buffer,i=this.valueSize,s=t*i+i,r=this.cumulativeWeight;if(r===0){for(let o=0;o!==i;++o)n[s+o]=n[o];r=e}else{r+=e;let o=e/r;this._mixBufferRegion(n,s,0,o,i)}this.cumulativeWeight=r}accumulateAdditive(t){let e=this.buffer,n=this.valueSize,i=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(e,i,0,t,n),this.cumulativeWeightAdditive+=t}apply(t){let e=this.valueSize,n=this.buffer,i=t*e+e,s=this.cumulativeWeight,r=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,s<1){let l=e*this._origIndex;this._mixBufferRegion(n,i,l,1-s,e)}r>0&&this._mixBufferRegionAdditive(n,i,this._addIndex*e,1,e);for(let l=e,c=e+e;l!==c;++l)if(n[l]!==n[l+e]){o.setValue(n,i);break}}saveOriginalState(){let t=this.binding,e=this.buffer,n=this.valueSize,i=n*this._origIndex;t.getValue(e,i);for(let s=n,r=i;s!==r;++s)e[s]=e[i+s%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let t=this.valueSize*3;this.binding.setValue(this.buffer,t)}_setAdditiveIdentityNumeric(){let t=this._addIndex*this.valueSize,e=t+this.valueSize;for(let n=t;n<e;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let t=this._origIndex*this.valueSize,e=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[e+n]=this.buffer[t+n]}_select(t,e,n,i,s){if(i>=.5)for(let r=0;r!==s;++r)t[e+r]=t[n+r]}_slerp(t,e,n,i){Jt.slerpFlat(t,e,t,e,t,n,i)}_slerpAdditive(t,e,n,i,s){let r=this._workIndex*s;Jt.multiplyQuaternionsFlat(t,r,t,e,t,n),Jt.slerpFlat(t,e,t,e,t,r,i)}_lerp(t,e,n,i,s){let r=1-i;for(let o=0;o!==s;++o){let l=e+o;t[l]=t[l]*r+t[n+o]*i}}_lerpAdditive(t,e,n,i,s){for(let r=0;r!==s;++r){let o=e+r;t[o]=t[o]+t[n+r]*i}}},il="\\[\\]\\.:\\/",sf=new RegExp("["+il+"]","g"),sl="[^"+il+"]",rf="[^"+il.replace("\\.","")+"]",of=/((?:WC+[\/:])*)/.source.replace("WC",sl),af=/(WCOD+)?/.source.replace("WCOD",rf),lf=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",sl),cf=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",sl),hf=new RegExp("^"+of+af+lf+cf+"$"),uf=["material","materials","bones","map"],za=class{constructor(t,e,n){let i=n||Pt.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Pt=class a{constructor(t,e,n){this.path=e,this.parsedPath=n||a.parseTrackName(e),this.node=a.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new a.Composite(t,e,n):new a(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(sf,"")}static parseTrackName(t){let e=hf.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);uf.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(s){for(let r=0;r<s.length;r++){let o=s[r];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,s=e.propertyIndex;if(t||(t=a.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let r=t[i];if(r===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[s]!==void 0&&(s=t.morphTargetDictionary[s])}l=this.BindingType.ArrayElement,this.resolvedProperty=r,this.propertyIndex=s}else r.fromArray!==void 0&&r.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=r):Array.isArray(r)?(l=this.BindingType.EntireArray,this.resolvedProperty=r):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Pt.Composite=za;Pt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Pt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Pt.prototype.GetterByBindingType=[Pt.prototype._getValue_direct,Pt.prototype._getValue_array,Pt.prototype._getValue_arrayElement,Pt.prototype._getValue_toArray];Pt.prototype.SetterByBindingTypeAndVersioning=[[Pt.prototype._setValue_direct,Pt.prototype._setValue_direct_setNeedsUpdate,Pt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Pt.prototype._setValue_array,Pt.prototype._setValue_array_setNeedsUpdate,Pt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Pt.prototype._setValue_arrayElement,Pt.prototype._setValue_arrayElement_setNeedsUpdate,Pt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Pt.prototype._setValue_fromArray,Pt.prototype._setValue_fromArray_setNeedsUpdate,Pt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var po=class{constructor(t,e,n=null,i=e.blendMode){this._mixer=t,this._clip=e,this._localRoot=n,this.blendMode=i;let s=e.tracks,r=s.length,o=new Array(r),l={endingStart:ci,endingEnd:ci};for(let c=0;c!==r;++c){let h=s[c].createInterpolant(null);o[c]=h,h.settings=l}this._interpolantSettings=l,this._interpolants=o,this._propertyBindings=new Array(r),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._weightInterpolant=null,this.loop=_o,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(t){return this._startTime=t,this}setLoop(t,e){return this.loop=t,this.repetitions=e,this}setEffectiveWeight(t){return this.weight=t,this._effectiveWeight=this.enabled?t:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(t){return this._scheduleFading(t,0,1)}fadeOut(t){return this._scheduleFading(t,1,0)}crossFadeFrom(t,e,n=!1){if(t.fadeOut(e),this.fadeIn(e),n===!0){let i=this._clip.duration,s=t._clip.duration,r=s/i,o=i/s;t.warp(1,r,e),this.warp(o,1,e)}return this}crossFadeTo(t,e,n=!1){return t.crossFadeFrom(this,e,n)}stopFading(){let t=this._weightInterpolant;return t!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this}setEffectiveTimeScale(t){return this.timeScale=t,this._effectiveTimeScale=this.paused?0:t,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(t){return this.timeScale=this._clip.duration/t,this.stopWarping()}syncWith(t){return this.time=t.time,this.timeScale=t.timeScale,this.stopWarping()}halt(t){return this.warp(this._effectiveTimeScale,0,t)}warp(t,e,n){let i=this._mixer,s=i.time,r=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=i._lendControlInterpolant(),this._timeScaleInterpolant=o);let l=o.parameterPositions,c=o.sampleValues;return l[0]=s,l[1]=s+n,c[0]=t/r,c[1]=e/r,this}stopWarping(){let t=this._timeScaleInterpolant;return t!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(t,e,n,i){if(!this.enabled){this._updateWeight(t);return}let s=this._startTime;if(s!==null){let l=(t-s)*n;l<0||n===0?e=0:(this._startTime=null,e=n*l)}e*=this._updateTimeScale(t);let r=this._updateTime(e),o=this._updateWeight(t);if(o>0){let l=this._interpolants,c=this._propertyBindings;switch(this.blendMode){case Qc:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(r),c[h].accumulateAdditive(o);break;case yo:default:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(r),c[h].accumulate(i,o)}}}_updateWeight(t){let e=0;if(this.enabled){e=this.weight;let n=this._weightInterpolant;if(n!==null){let i=n.evaluate(t)[0];e*=i,t>n.parameterPositions[1]&&(this.stopFading(),i===0&&(this.enabled=!1))}}return this._effectiveWeight=e,e}_updateTimeScale(t){let e=0;if(!this.paused){e=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let i=n.evaluate(t)[0];e*=i,t>n.parameterPositions[1]&&(this.stopWarping(),e===0?this.paused=!0:this.timeScale=e)}}return this._effectiveTimeScale=e,e}_updateTime(t){let e=this._clip.duration,n=this.loop,i=this.time+t,s=this._loopCount,r=n===jc;if(t===0)return s===-1?i:r&&(s&1)===1?e-i:i;if(n===xo){s===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));t:{if(i>=e)i=e;else if(i<0)i=0;else{this.time=i;break t}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:t<0?-1:1})}}else{if(s===-1&&(t>=0?(s=0,this._setEndings(!0,this.repetitions===0,r)):this._setEndings(this.repetitions===0,!0,r)),i>=e||i<0){let o=Math.floor(i/e);i-=e*o,s+=Math.abs(o);let l=this.repetitions-s;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,i=t>0?e:0,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:t>0?1:-1});else{if(l===1){let c=t<0;this._setEndings(c,!c,r)}else this._setEndings(!1,!1,r);this._loopCount=s,this.time=i,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this.time=i;if(r&&(s&1)===1)return e-i}return i}_setEndings(t,e,n){let i=this._interpolantSettings;n?(i.endingStart=hi,i.endingEnd=hi):(t?i.endingStart=this.zeroSlopeAtStart?hi:ci:i.endingStart=Ds,e?i.endingEnd=this.zeroSlopeAtEnd?hi:ci:i.endingEnd=Ds)}_scheduleFading(t,e,n){let i=this._mixer,s=i.time,r=this._weightInterpolant;r===null&&(r=i._lendControlInterpolant(),this._weightInterpolant=r);let o=r.parameterPositions,l=r.sampleValues;return o[0]=s,l[0]=e,o[1]=s+t,l[1]=n,this}},ff=new Float32Array(1),nr=class extends Xn{constructor(t){super(),this._root=t,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1}_bindAction(t,e){let n=t._localRoot||this._root,i=t._clip.tracks,s=i.length,r=t._propertyBindings,o=t._interpolants,l=n.uuid,c=this._bindingsByRootAndName,h=c[l];h===void 0&&(h={},c[l]=h);for(let u=0;u!==s;++u){let f=i[u],d=f.name,m=h[d];if(m!==void 0)++m.referenceCount,r[u]=m;else{if(m=r[u],m!==void 0){m._cacheIndex===null&&(++m.referenceCount,this._addInactiveBinding(m,l,d));continue}let _=e&&e._propertyBindings[u].binding.parsedPath;m=new fo(Pt.create(n,d,_),f.ValueTypeName,f.getValueSize()),++m.referenceCount,this._addInactiveBinding(m,l,d),r[u]=m}o[u].resultBuffer=m.buffer}}_activateAction(t){if(!this._isActiveAction(t)){if(t._cacheIndex===null){let n=(t._localRoot||this._root).uuid,i=t._clip.uuid,s=this._actionsByClip[i];this._bindAction(t,s&&s.knownActions[0]),this._addInactiveAction(t,i,n)}let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let s=e[n];s.useCount++===0&&(this._lendBinding(s),s.saveOriginalState())}this._lendAction(t)}}_deactivateAction(t){if(this._isActiveAction(t)){let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let s=e[n];--s.useCount===0&&(s.restoreOriginalState(),this._takeBackBinding(s))}this._takeBackAction(t)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;let t=this;this.stats={actions:{get total(){return t._actions.length},get inUse(){return t._nActiveActions}},bindings:{get total(){return t._bindings.length},get inUse(){return t._nActiveBindings}},controlInterpolants:{get total(){return t._controlInterpolants.length},get inUse(){return t._nActiveControlInterpolants}}}}_isActiveAction(t){let e=t._cacheIndex;return e!==null&&e<this._nActiveActions}_addInactiveAction(t,e,n){let i=this._actions,s=this._actionsByClip,r=s[e];if(r===void 0)r={knownActions:[t],actionByRoot:{}},t._byClipCacheIndex=0,s[e]=r;else{let o=r.knownActions;t._byClipCacheIndex=o.length,o.push(t)}t._cacheIndex=i.length,i.push(t),r.actionByRoot[n]=t}_removeInactiveAction(t){let e=this._actions,n=e[e.length-1],i=t._cacheIndex;n._cacheIndex=i,e[i]=n,e.pop(),t._cacheIndex=null;let s=t._clip.uuid,r=this._actionsByClip,o=r[s],l=o.knownActions,c=l[l.length-1],h=t._byClipCacheIndex;c._byClipCacheIndex=h,l[h]=c,l.pop(),t._byClipCacheIndex=null;let u=o.actionByRoot,f=(t._localRoot||this._root).uuid;delete u[f],l.length===0&&delete r[s],this._removeInactiveBindingsForAction(t)}_removeInactiveBindingsForAction(t){let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let s=e[n];--s.referenceCount===0&&this._removeInactiveBinding(s)}}_lendAction(t){let e=this._actions,n=t._cacheIndex,i=this._nActiveActions++,s=e[i];t._cacheIndex=i,e[i]=t,s._cacheIndex=n,e[n]=s}_takeBackAction(t){let e=this._actions,n=t._cacheIndex,i=--this._nActiveActions,s=e[i];t._cacheIndex=i,e[i]=t,s._cacheIndex=n,e[n]=s}_addInactiveBinding(t,e,n){let i=this._bindingsByRootAndName,s=this._bindings,r=i[e];r===void 0&&(r={},i[e]=r),r[n]=t,t._cacheIndex=s.length,s.push(t)}_removeInactiveBinding(t){let e=this._bindings,n=t.binding,i=n.rootNode.uuid,s=n.path,r=this._bindingsByRootAndName,o=r[i],l=e[e.length-1],c=t._cacheIndex;l._cacheIndex=c,e[c]=l,e.pop(),delete o[s],Object.keys(o).length===0&&delete r[i]}_lendBinding(t){let e=this._bindings,n=t._cacheIndex,i=this._nActiveBindings++,s=e[i];t._cacheIndex=i,e[i]=t,s._cacheIndex=n,e[n]=s}_takeBackBinding(t){let e=this._bindings,n=t._cacheIndex,i=--this._nActiveBindings,s=e[i];t._cacheIndex=i,e[i]=t,s._cacheIndex=n,e[n]=s}_lendControlInterpolant(){let t=this._controlInterpolants,e=this._nActiveControlInterpolants++,n=t[e];return n===void 0&&(n=new Ks(new Float32Array(2),new Float32Array(2),1,ff),n.__cacheIndex=e,t[e]=n),n}_takeBackControlInterpolant(t){let e=this._controlInterpolants,n=t.__cacheIndex,i=--this._nActiveControlInterpolants,s=e[i];t.__cacheIndex=i,e[i]=t,s.__cacheIndex=n,e[n]=s}clipAction(t,e,n){let i=e||this._root,s=i.uuid,r=typeof t=="string"?yi.findByName(i,t):t,o=r!==null?r.uuid:t,l=this._actionsByClip[o],c=null;if(n===void 0&&(r!==null?n=r.blendMode:n=yo),l!==void 0){let u=l.actionByRoot[s];if(u!==void 0&&u.blendMode===n)return u;c=l.knownActions[0],r===null&&(r=c._clip)}if(r===null)return null;let h=new po(this,r,e,n);return this._bindAction(h,c),this._addInactiveAction(h,o,s),h}existingAction(t,e){let n=e||this._root,i=n.uuid,s=typeof t=="string"?yi.findByName(n,t):t,r=s?s.uuid:t,o=this._actionsByClip[r];return o!==void 0&&o.actionByRoot[i]||null}stopAllAction(){let t=this._actions,e=this._nActiveActions;for(let n=e-1;n>=0;--n)t[n].stop();return this}update(t){t*=this.timeScale;let e=this._actions,n=this._nActiveActions,i=this.time+=t,s=Math.sign(t),r=this._accuIndex^=1;for(let c=0;c!==n;++c)e[c]._update(i,t,s,r);let o=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)o[c].apply(r);return this}setTime(t){this.time=0;for(let e=0;e<this._actions.length;e++)this._actions[e].time=0;return this.update(t)}getRoot(){return this._root}uncacheClip(t){let e=this._actions,n=t.uuid,i=this._actionsByClip,s=i[n];if(s!==void 0){let r=s.knownActions;for(let o=0,l=r.length;o!==l;++o){let c=r[o];this._deactivateAction(c);let h=c._cacheIndex,u=e[e.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,u._cacheIndex=h,e[h]=u,e.pop(),this._removeInactiveBindingsForAction(c)}delete i[n]}}uncacheRoot(t){let e=t.uuid,n=this._actionsByClip;for(let r in n){let o=n[r].actionByRoot,l=o[e];l!==void 0&&(this._deactivateAction(l),this._removeInactiveAction(l))}let i=this._bindingsByRootAndName,s=i[e];if(s!==void 0)for(let r in s){let o=s[r];o.restoreOriginalState(),this._removeInactiveBinding(o)}}uncacheAction(t,e){let n=this.existingAction(t,e);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");var df=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,pf=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,mf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,gf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,xf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,_f=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,yf=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,vf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Mf=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,bf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Sf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,wf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Tf=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Af=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Ef=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Rf=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Cf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,If=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Pf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Lf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Df=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Nf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Uf=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,zf=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Of=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Ff=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Bf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,kf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Vf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Hf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Gf="gl_FragColor = linearToOutputTexel( gl_FragColor );",Wf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Xf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,qf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Yf=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Zf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Kf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Jf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,$f=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,jf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Qf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,td=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,ed=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,nd=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,id=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,sd=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,rd=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,od=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,ad=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,ld=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,cd=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,hd=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,ud=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,fd=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,dd=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,pd=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,md=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,gd=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,xd=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,_d=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,yd=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,vd=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Md=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,bd=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Sd=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,wd=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Td=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Ad=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Ed=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Rd=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Cd=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Id=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Pd=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Ld=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Dd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Nd=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Ud=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,zd=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Od=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Fd=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Bd=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,kd=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Vd=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Hd=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Gd=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Wd=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Xd=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,qd=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Yd=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Zd=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Kd=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Jd=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,$d=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,jd=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Qd=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,tp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,ep=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,np=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,ip=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,sp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,rp=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,op=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,ap=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,lp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,cp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,hp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,up=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,fp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,dp=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,pp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,mp=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,gp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,xp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,_p=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,yp=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,vp=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Mp=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,bp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Sp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,wp=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Tp=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ap=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Ep=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Rp=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Cp=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ip=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Pp=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Lp=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Dp=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Np=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Up=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,zp=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Op=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Fp=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Bp=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,kp=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Vp=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Hp=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Gp=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Wp=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Xp=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Mt={alphahash_fragment:df,alphahash_pars_fragment:pf,alphamap_fragment:mf,alphamap_pars_fragment:gf,alphatest_fragment:xf,alphatest_pars_fragment:_f,aomap_fragment:yf,aomap_pars_fragment:vf,batching_pars_vertex:Mf,batching_vertex:bf,begin_vertex:Sf,beginnormal_vertex:wf,bsdfs:Tf,iridescence_fragment:Af,bumpmap_pars_fragment:Ef,clipping_planes_fragment:Rf,clipping_planes_pars_fragment:Cf,clipping_planes_pars_vertex:If,clipping_planes_vertex:Pf,color_fragment:Lf,color_pars_fragment:Df,color_pars_vertex:Nf,color_vertex:Uf,common:zf,cube_uv_reflection_fragment:Of,defaultnormal_vertex:Ff,displacementmap_pars_vertex:Bf,displacementmap_vertex:kf,emissivemap_fragment:Vf,emissivemap_pars_fragment:Hf,colorspace_fragment:Gf,colorspace_pars_fragment:Wf,envmap_fragment:Xf,envmap_common_pars_fragment:qf,envmap_pars_fragment:Yf,envmap_pars_vertex:Zf,envmap_physical_pars_fragment:rd,envmap_vertex:Kf,fog_vertex:Jf,fog_pars_vertex:$f,fog_fragment:jf,fog_pars_fragment:Qf,gradientmap_pars_fragment:td,lightmap_pars_fragment:ed,lights_lambert_fragment:nd,lights_lambert_pars_fragment:id,lights_pars_begin:sd,lights_toon_fragment:od,lights_toon_pars_fragment:ad,lights_phong_fragment:ld,lights_phong_pars_fragment:cd,lights_physical_fragment:hd,lights_physical_pars_fragment:ud,lights_fragment_begin:fd,lights_fragment_maps:dd,lights_fragment_end:pd,logdepthbuf_fragment:md,logdepthbuf_pars_fragment:gd,logdepthbuf_pars_vertex:xd,logdepthbuf_vertex:_d,map_fragment:yd,map_pars_fragment:vd,map_particle_fragment:Md,map_particle_pars_fragment:bd,metalnessmap_fragment:Sd,metalnessmap_pars_fragment:wd,morphinstance_vertex:Td,morphcolor_vertex:Ad,morphnormal_vertex:Ed,morphtarget_pars_vertex:Rd,morphtarget_vertex:Cd,normal_fragment_begin:Id,normal_fragment_maps:Pd,normal_pars_fragment:Ld,normal_pars_vertex:Dd,normal_vertex:Nd,normalmap_pars_fragment:Ud,clearcoat_normal_fragment_begin:zd,clearcoat_normal_fragment_maps:Od,clearcoat_pars_fragment:Fd,iridescence_pars_fragment:Bd,opaque_fragment:kd,packing:Vd,premultiplied_alpha_fragment:Hd,project_vertex:Gd,dithering_fragment:Wd,dithering_pars_fragment:Xd,roughnessmap_fragment:qd,roughnessmap_pars_fragment:Yd,shadowmap_pars_fragment:Zd,shadowmap_pars_vertex:Kd,shadowmap_vertex:Jd,shadowmask_pars_fragment:$d,skinbase_vertex:jd,skinning_pars_vertex:Qd,skinning_vertex:tp,skinnormal_vertex:ep,specularmap_fragment:np,specularmap_pars_fragment:ip,tonemapping_fragment:sp,tonemapping_pars_fragment:rp,transmission_fragment:op,transmission_pars_fragment:ap,uv_pars_fragment:lp,uv_pars_vertex:cp,uv_vertex:hp,worldpos_vertex:up,background_vert:fp,background_frag:dp,backgroundCube_vert:pp,backgroundCube_frag:mp,cube_vert:gp,cube_frag:xp,depth_vert:_p,depth_frag:yp,distanceRGBA_vert:vp,distanceRGBA_frag:Mp,equirect_vert:bp,equirect_frag:Sp,linedashed_vert:wp,linedashed_frag:Tp,meshbasic_vert:Ap,meshbasic_frag:Ep,meshlambert_vert:Rp,meshlambert_frag:Cp,meshmatcap_vert:Ip,meshmatcap_frag:Pp,meshnormal_vert:Lp,meshnormal_frag:Dp,meshphong_vert:Np,meshphong_frag:Up,meshphysical_vert:zp,meshphysical_frag:Op,meshtoon_vert:Fp,meshtoon_frag:Bp,points_vert:kp,points_frag:Vp,shadow_vert:Hp,shadow_frag:Gp,sprite_vert:Wp,sprite_frag:Xp},et={common:{diffuse:{value:new pt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new mt},alphaMap:{value:null},alphaMapTransform:{value:new mt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new mt}},envmap:{envMap:{value:null},envMapRotation:{value:new mt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new mt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new mt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new mt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new mt},normalScale:{value:new rt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new mt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new mt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new mt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new mt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new pt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new pt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new mt},alphaTest:{value:0},uvTransform:{value:new mt}},sprite:{diffuse:{value:new pt(16777215)},opacity:{value:1},center:{value:new rt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new mt},alphaMap:{value:null},alphaMapTransform:{value:new mt},alphaTest:{value:0}}},ch={basic:{uniforms:_e([et.common,et.specularmap,et.envmap,et.aomap,et.lightmap,et.fog]),vertexShader:Mt.meshbasic_vert,fragmentShader:Mt.meshbasic_frag},lambert:{uniforms:_e([et.common,et.specularmap,et.envmap,et.aomap,et.lightmap,et.emissivemap,et.bumpmap,et.normalmap,et.displacementmap,et.fog,et.lights,{emissive:{value:new pt(0)}}]),vertexShader:Mt.meshlambert_vert,fragmentShader:Mt.meshlambert_frag},phong:{uniforms:_e([et.common,et.specularmap,et.envmap,et.aomap,et.lightmap,et.emissivemap,et.bumpmap,et.normalmap,et.displacementmap,et.fog,et.lights,{emissive:{value:new pt(0)},specular:{value:new pt(1118481)},shininess:{value:30}}]),vertexShader:Mt.meshphong_vert,fragmentShader:Mt.meshphong_frag},standard:{uniforms:_e([et.common,et.envmap,et.aomap,et.lightmap,et.emissivemap,et.bumpmap,et.normalmap,et.displacementmap,et.roughnessmap,et.metalnessmap,et.fog,et.lights,{emissive:{value:new pt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Mt.meshphysical_vert,fragmentShader:Mt.meshphysical_frag},toon:{uniforms:_e([et.common,et.aomap,et.lightmap,et.emissivemap,et.bumpmap,et.normalmap,et.displacementmap,et.gradientmap,et.fog,et.lights,{emissive:{value:new pt(0)}}]),vertexShader:Mt.meshtoon_vert,fragmentShader:Mt.meshtoon_frag},matcap:{uniforms:_e([et.common,et.bumpmap,et.normalmap,et.displacementmap,et.fog,{matcap:{value:null}}]),vertexShader:Mt.meshmatcap_vert,fragmentShader:Mt.meshmatcap_frag},points:{uniforms:_e([et.points,et.fog]),vertexShader:Mt.points_vert,fragmentShader:Mt.points_frag},dashed:{uniforms:_e([et.common,et.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Mt.linedashed_vert,fragmentShader:Mt.linedashed_frag},depth:{uniforms:_e([et.common,et.displacementmap]),vertexShader:Mt.depth_vert,fragmentShader:Mt.depth_frag},normal:{uniforms:_e([et.common,et.bumpmap,et.normalmap,et.displacementmap,{opacity:{value:1}}]),vertexShader:Mt.meshnormal_vert,fragmentShader:Mt.meshnormal_frag},sprite:{uniforms:_e([et.sprite,et.fog]),vertexShader:Mt.sprite_vert,fragmentShader:Mt.sprite_frag},background:{uniforms:{uvTransform:{value:new mt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Mt.background_vert,fragmentShader:Mt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new mt}},vertexShader:Mt.backgroundCube_vert,fragmentShader:Mt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Mt.cube_vert,fragmentShader:Mt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Mt.equirect_vert,fragmentShader:Mt.equirect_frag},distanceRGBA:{uniforms:_e([et.common,et.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Mt.distanceRGBA_vert,fragmentShader:Mt.distanceRGBA_frag},shadow:{uniforms:_e([et.lights,et.fog,{color:{value:new pt(0)},opacity:{value:1}}]),vertexShader:Mt.shadow_vert,fragmentShader:Mt.shadow_frag}};ch.physical={uniforms:_e([ch.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new mt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new mt},clearcoatNormalScale:{value:new rt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new mt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new mt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new mt},sheen:{value:0},sheenColor:{value:new pt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new mt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new mt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new mt},transmissionSamplerSize:{value:new rt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new mt},attenuationDistance:{value:0},attenuationColor:{value:new pt(0)},specularColor:{value:new pt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new mt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new mt},anisotropyVector:{value:new rt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new mt}}]),vertexShader:Mt.meshphysical_vert,fragmentShader:Mt.meshphysical_frag};var Mi=(1+Math.sqrt(5))/2,cs=1/Mi,gy=[new D(-Mi,cs,0),new D(Mi,cs,0),new D(-cs,0,Mi),new D(cs,0,Mi),new D(0,Mi,-cs),new D(0,Mi,cs),new D(-1,1,-1),new D(1,1,-1),new D(-1,1,1),new D(1,1,1)];var xy=new Float32Array(16),_y=new Float32Array(9),yy=new Float32Array(4);var vy={[Oa]:Fa,[Ba]:Ha,[ka]:Ga,[Ps]:Va,[Fa]:Oa,[Ha]:Ba,[Ga]:ka,[Va]:Ps};function rl(a,t){if(t===$a)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),a;if(t===ls||t===rr){let e=a.getIndex();if(e===null){let r=[],o=a.getAttribute("position");if(o!==void 0){for(let l=0;l<o.count;l++)r.push(l);a.setIndex(r),e=a.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),a}let n=e.count-2,i=[];if(t===ls)for(let r=1;r<=n;r++)i.push(e.getX(0)),i.push(e.getX(r)),i.push(e.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(i.push(e.getX(r)),i.push(e.getX(r+1)),i.push(e.getX(r+2))):(i.push(e.getX(r+2)),i.push(e.getX(r+1)),i.push(e.getX(r)));i.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let s=a.clone();return s.setIndex(i),s.clearGroups(),s}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",t),a}var vo=class extends an{constructor(t){super(t),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(e){return new fl(e)}),this.register(function(e){return new dl(e)}),this.register(function(e){return new bl(e)}),this.register(function(e){return new Sl(e)}),this.register(function(e){return new wl(e)}),this.register(function(e){return new ml(e)}),this.register(function(e){return new gl(e)}),this.register(function(e){return new xl(e)}),this.register(function(e){return new _l(e)}),this.register(function(e){return new ul(e)}),this.register(function(e){return new yl(e)}),this.register(function(e){return new pl(e)}),this.register(function(e){return new Ml(e)}),this.register(function(e){return new vl(e)}),this.register(function(e){return new cl(e)}),this.register(function(e){return new Tl(e)}),this.register(function(e){return new Al(e)})}load(t,e,n,i){let s=this,r;if(this.resourcePath!=="")r=this.resourcePath;else if(this.path!==""){let c=An.extractUrlBase(t);r=An.resolveURL(c,this.path)}else r=An.extractUrlBase(t);this.manager.itemStart(t);let o=function(c){i?i(c):console.error(c),s.manager.itemError(t),s.manager.itemEnd(t)},l=new ss(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(t,function(c){try{s.parse(c,r,function(h){e(h),s.manager.itemEnd(t)},o)}catch(h){o(h)}},n,o)}setDRACOLoader(t){return this.dracoLoader=t,this}setKTX2Loader(t){return this.ktx2Loader=t,this}setMeshoptDecoder(t){return this.meshoptDecoder=t,this}register(t){return this.pluginCallbacks.indexOf(t)===-1&&this.pluginCallbacks.push(t),this}unregister(t){return this.pluginCallbacks.indexOf(t)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(t),1),this}parse(t,e,n,i){let s,r={},o={},l=new TextDecoder;if(typeof t=="string")s=JSON.parse(t);else if(t instanceof ArrayBuffer)if(l.decode(new Uint8Array(t,0,4))===mh){try{r[vt.KHR_BINARY_GLTF]=new El(t)}catch(u){i&&i(u);return}s=JSON.parse(r[vt.KHR_BINARY_GLTF].content)}else s=JSON.parse(l.decode(t));else s=t;if(s.asset===void 0||s.asset.version[0]<2){i&&i(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new Nl(s,{path:e||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](c);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[u.name]=u,r[u.name]=!0}if(s.extensionsUsed)for(let h=0;h<s.extensionsUsed.length;++h){let u=s.extensionsUsed[h],f=s.extensionsRequired||[];switch(u){case vt.KHR_MATERIALS_UNLIT:r[u]=new hl;break;case vt.KHR_DRACO_MESH_COMPRESSION:r[u]=new Rl(s,this.dracoLoader);break;case vt.KHR_TEXTURE_TRANSFORM:r[u]=new Cl;break;case vt.KHR_MESH_QUANTIZATION:r[u]=new Il;break;default:f.indexOf(u)>=0&&o[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}c.setExtensions(r),c.setPlugins(o),c.parse(n,i)}parseAsync(t,e){let n=this;return new Promise(function(i,s){n.parse(t,e,i,s)})}};function qp(){let a={};return{get:function(t){return a[t]},add:function(t,e){a[t]=e},remove:function(t){delete a[t]},removeAll:function(){a={}}}}var vt={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},cl=class{constructor(t){this.parser=t,this.name=vt.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let t=this.parser,e=this.parser.json.nodes||[];for(let n=0,i=e.length;n<i;n++){let s=e[n];s.extensions&&s.extensions[this.name]&&s.extensions[this.name].light!==void 0&&t._addNodeRef(this.cache,s.extensions[this.name].light)}}_loadLight(t){let e=this.parser,n="light:"+t,i=e.cache.get(n);if(i)return i;let s=e.json,l=((s.extensions&&s.extensions[this.name]||{}).lights||[])[t],c,h=new pt(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],Re);let u=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new tr(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new Qs(h),c.distance=u;break;case"spot":c=new js(h),c.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),ln(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=e.createUniqueName(l.name||"light_"+t),i=Promise.resolve(c),e.cache.add(n,i),i}getDependency(t,e){if(t==="light")return this._loadLight(e)}createNodeAttachment(t){let e=this,n=this.parser,s=n.json.nodes[t],o=(s.extensions&&s.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(l){return n._getNodeRef(e.cache,o,l)})}},hl=class{constructor(){this.name=vt.KHR_MATERIALS_UNLIT}getMaterialType(){return Dt}extendParams(t,e,n){let i=[];t.color=new pt(1,1,1),t.opacity=1;let s=e.pbrMetallicRoughness;if(s){if(Array.isArray(s.baseColorFactor)){let r=s.baseColorFactor;t.color.setRGB(r[0],r[1],r[2],Re),t.opacity=r[3]}s.baseColorTexture!==void 0&&i.push(n.assignTexture(t,"map",s.baseColorTexture,Wt))}return Promise.all(i)}},ul=class{constructor(t){this.parser=t,this.name=vt.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(t,e){let i=this.parser.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=i.extensions[this.name].emissiveStrength;return s!==void 0&&(e.emissiveIntensity=s),Promise.resolve()}},fl=class{constructor(t){this.parser=t,this.name=vt.KHR_MATERIALS_CLEARCOAT}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:be}extendMaterialParams(t,e){let n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];if(r.clearcoatFactor!==void 0&&(e.clearcoat=r.clearcoatFactor),r.clearcoatTexture!==void 0&&s.push(n.assignTexture(e,"clearcoatMap",r.clearcoatTexture)),r.clearcoatRoughnessFactor!==void 0&&(e.clearcoatRoughness=r.clearcoatRoughnessFactor),r.clearcoatRoughnessTexture!==void 0&&s.push(n.assignTexture(e,"clearcoatRoughnessMap",r.clearcoatRoughnessTexture)),r.clearcoatNormalTexture!==void 0&&(s.push(n.assignTexture(e,"clearcoatNormalMap",r.clearcoatNormalTexture)),r.clearcoatNormalTexture.scale!==void 0)){let o=r.clearcoatNormalTexture.scale;e.clearcoatNormalScale=new rt(o,o)}return Promise.all(s)}},dl=class{constructor(t){this.parser=t,this.name=vt.KHR_MATERIALS_DISPERSION}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:be}extendMaterialParams(t,e){let i=this.parser.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=i.extensions[this.name];return e.dispersion=s.dispersion!==void 0?s.dispersion:0,Promise.resolve()}},pl=class{constructor(t){this.parser=t,this.name=vt.KHR_MATERIALS_IRIDESCENCE}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:be}extendMaterialParams(t,e){let n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];return r.iridescenceFactor!==void 0&&(e.iridescence=r.iridescenceFactor),r.iridescenceTexture!==void 0&&s.push(n.assignTexture(e,"iridescenceMap",r.iridescenceTexture)),r.iridescenceIor!==void 0&&(e.iridescenceIOR=r.iridescenceIor),e.iridescenceThicknessRange===void 0&&(e.iridescenceThicknessRange=[100,400]),r.iridescenceThicknessMinimum!==void 0&&(e.iridescenceThicknessRange[0]=r.iridescenceThicknessMinimum),r.iridescenceThicknessMaximum!==void 0&&(e.iridescenceThicknessRange[1]=r.iridescenceThicknessMaximum),r.iridescenceThicknessTexture!==void 0&&s.push(n.assignTexture(e,"iridescenceThicknessMap",r.iridescenceThicknessTexture)),Promise.all(s)}},ml=class{constructor(t){this.parser=t,this.name=vt.KHR_MATERIALS_SHEEN}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:be}extendMaterialParams(t,e){let n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[];e.sheenColor=new pt(0,0,0),e.sheenRoughness=0,e.sheen=1;let r=i.extensions[this.name];if(r.sheenColorFactor!==void 0){let o=r.sheenColorFactor;e.sheenColor.setRGB(o[0],o[1],o[2],Re)}return r.sheenRoughnessFactor!==void 0&&(e.sheenRoughness=r.sheenRoughnessFactor),r.sheenColorTexture!==void 0&&s.push(n.assignTexture(e,"sheenColorMap",r.sheenColorTexture,Wt)),r.sheenRoughnessTexture!==void 0&&s.push(n.assignTexture(e,"sheenRoughnessMap",r.sheenRoughnessTexture)),Promise.all(s)}},gl=class{constructor(t){this.parser=t,this.name=vt.KHR_MATERIALS_TRANSMISSION}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:be}extendMaterialParams(t,e){let n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];return r.transmissionFactor!==void 0&&(e.transmission=r.transmissionFactor),r.transmissionTexture!==void 0&&s.push(n.assignTexture(e,"transmissionMap",r.transmissionTexture)),Promise.all(s)}},xl=class{constructor(t){this.parser=t,this.name=vt.KHR_MATERIALS_VOLUME}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:be}extendMaterialParams(t,e){let n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];e.thickness=r.thicknessFactor!==void 0?r.thicknessFactor:0,r.thicknessTexture!==void 0&&s.push(n.assignTexture(e,"thicknessMap",r.thicknessTexture)),e.attenuationDistance=r.attenuationDistance||1/0;let o=r.attenuationColor||[1,1,1];return e.attenuationColor=new pt().setRGB(o[0],o[1],o[2],Re),Promise.all(s)}},_l=class{constructor(t){this.parser=t,this.name=vt.KHR_MATERIALS_IOR}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:be}extendMaterialParams(t,e){let i=this.parser.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=i.extensions[this.name];return e.ior=s.ior!==void 0?s.ior:1.5,Promise.resolve()}},yl=class{constructor(t){this.parser=t,this.name=vt.KHR_MATERIALS_SPECULAR}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:be}extendMaterialParams(t,e){let n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];e.specularIntensity=r.specularFactor!==void 0?r.specularFactor:1,r.specularTexture!==void 0&&s.push(n.assignTexture(e,"specularIntensityMap",r.specularTexture));let o=r.specularColorFactor||[1,1,1];return e.specularColor=new pt().setRGB(o[0],o[1],o[2],Re),r.specularColorTexture!==void 0&&s.push(n.assignTexture(e,"specularColorMap",r.specularColorTexture,Wt)),Promise.all(s)}},vl=class{constructor(t){this.parser=t,this.name=vt.EXT_MATERIALS_BUMP}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:be}extendMaterialParams(t,e){let n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];return e.bumpScale=r.bumpFactor!==void 0?r.bumpFactor:1,r.bumpTexture!==void 0&&s.push(n.assignTexture(e,"bumpMap",r.bumpTexture)),Promise.all(s)}},Ml=class{constructor(t){this.parser=t,this.name=vt.KHR_MATERIALS_ANISOTROPY}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:be}extendMaterialParams(t,e){let n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];return r.anisotropyStrength!==void 0&&(e.anisotropy=r.anisotropyStrength),r.anisotropyRotation!==void 0&&(e.anisotropyRotation=r.anisotropyRotation),r.anisotropyTexture!==void 0&&s.push(n.assignTexture(e,"anisotropyMap",r.anisotropyTexture)),Promise.all(s)}},bl=class{constructor(t){this.parser=t,this.name=vt.KHR_TEXTURE_BASISU}loadTexture(t){let e=this.parser,n=e.json,i=n.textures[t];if(!i.extensions||!i.extensions[this.name])return null;let s=i.extensions[this.name],r=e.options.ktx2Loader;if(!r){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return e.loadTextureImage(t,s.source,r)}},Sl=class{constructor(t){this.parser=t,this.name=vt.EXT_TEXTURE_WEBP}loadTexture(t){let e=this.name,n=this.parser,i=n.json,s=i.textures[t];if(!s.extensions||!s.extensions[e])return null;let r=s.extensions[e],o=i.images[r.source],l=n.textureLoader;if(o.uri){let c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return n.loadTextureImage(t,r.source,l)}},wl=class{constructor(t){this.parser=t,this.name=vt.EXT_TEXTURE_AVIF}loadTexture(t){let e=this.name,n=this.parser,i=n.json,s=i.textures[t];if(!s.extensions||!s.extensions[e])return null;let r=s.extensions[e],o=i.images[r.source],l=n.textureLoader;if(o.uri){let c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return n.loadTextureImage(t,r.source,l)}},Tl=class{constructor(t){this.name=vt.EXT_MESHOPT_COMPRESSION,this.parser=t}loadBufferView(t){let e=this.parser.json,n=e.bufferViews[t];if(n.extensions&&n.extensions[this.name]){let i=n.extensions[this.name],s=this.parser.getDependency("buffer",i.buffer),r=this.parser.options.meshoptDecoder;if(!r||!r.supported){if(e.extensionsRequired&&e.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return s.then(function(o){let l=i.byteOffset||0,c=i.byteLength||0,h=i.count,u=i.byteStride,f=new Uint8Array(o,l,c);return r.decodeGltfBufferAsync?r.decodeGltfBufferAsync(h,u,f,i.mode,i.filter).then(function(d){return d.buffer}):r.ready.then(function(){let d=new ArrayBuffer(h*u);return r.decodeGltfBuffer(new Uint8Array(d),h,u,f,i.mode,i.filter),d})})}else return null}},Al=class{constructor(t){this.name=vt.EXT_MESH_GPU_INSTANCING,this.parser=t}createNodeMesh(t){let e=this.parser.json,n=e.nodes[t];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let i=e.meshes[n.mesh];for(let c of i.primitives)if(c.mode!==Be.TRIANGLES&&c.mode!==Be.TRIANGLE_STRIP&&c.mode!==Be.TRIANGLE_FAN&&c.mode!==void 0)return null;let r=n.extensions[this.name].attributes,o=[],l={};for(let c in r)o.push(this.parser.getDependency("accessor",r[c]).then(h=>(l[c]=h,l[c])));return o.length<1?null:(o.push(this.parser.createNodeMesh(t)),Promise.all(o).then(c=>{let h=c.pop(),u=h.isGroup?h.children:[h],f=c[0].count,d=[];for(let m of u){let _=new ft,x=new D,y=new Jt,w=new D(1,1,1),R=new Ce(m.geometry,m.material,f);for(let A=0;A<f;A++)l.TRANSLATION&&x.fromBufferAttribute(l.TRANSLATION,A),l.ROTATION&&y.fromBufferAttribute(l.ROTATION,A),l.SCALE&&w.fromBufferAttribute(l.SCALE,A),R.setMatrixAt(A,_.compose(x,y,w));for(let A in l)if(A==="_COLOR_0"){let E=l[A];R.instanceColor=new qn(E.array,E.itemSize,E.normalized)}else A!=="TRANSLATION"&&A!=="ROTATION"&&A!=="SCALE"&&m.geometry.setAttribute(A,l[A]);Ot.prototype.copy.call(R,m),this.parser.assignFinalMaterial(R),d.push(R)}return h.isGroup?(h.clear(),h.add(...d),h):d[0]}))}},mh="glTF",or=12,uh={JSON:1313821514,BIN:5130562},El=class{constructor(t){this.name=vt.KHR_BINARY_GLTF,this.content=null,this.body=null;let e=new DataView(t,0,or),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(t.slice(0,4))),version:e.getUint32(4,!0),length:e.getUint32(8,!0)},this.header.magic!==mh)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let i=this.header.length-or,s=new DataView(t,or),r=0;for(;r<i;){let o=s.getUint32(r,!0);r+=4;let l=s.getUint32(r,!0);if(r+=4,l===uh.JSON){let c=new Uint8Array(t,or+r,o);this.content=n.decode(c)}else if(l===uh.BIN){let c=or+r;this.body=t.slice(c,c+o)}r+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Rl=class{constructor(t,e){if(!e)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=vt.KHR_DRACO_MESH_COMPRESSION,this.json=t,this.dracoLoader=e,this.dracoLoader.preload()}decodePrimitive(t,e){let n=this.json,i=this.dracoLoader,s=t.extensions[this.name].bufferView,r=t.extensions[this.name].attributes,o={},l={},c={};for(let h in r){let u=Ll[h]||h.toLowerCase();o[u]=r[h]}for(let h in t.attributes){let u=Ll[h]||h.toLowerCase();if(r[h]!==void 0){let f=n.accessors[t.attributes[h]],d=hs[f.componentType];c[u]=d.name,l[u]=f.normalized===!0}}return e.getDependency("bufferView",s).then(function(h){return new Promise(function(u,f){i.decodeDracoFile(h,function(d){for(let m in d.attributes){let _=d.attributes[m],x=l[m];x!==void 0&&(_.normalized=x)}u(d)},o,c,Re,f)})})}},Cl=class{constructor(){this.name=vt.KHR_TEXTURE_TRANSFORM}extendTexture(t,e){return(e.texCoord===void 0||e.texCoord===t.channel)&&e.offset===void 0&&e.rotation===void 0&&e.scale===void 0||(t=t.clone(),e.texCoord!==void 0&&(t.channel=e.texCoord),e.offset!==void 0&&t.offset.fromArray(e.offset),e.rotation!==void 0&&(t.rotation=e.rotation),e.scale!==void 0&&t.repeat.fromArray(e.scale),t.needsUpdate=!0),t}},Il=class{constructor(){this.name=vt.KHR_MESH_QUANTIZATION}},Mo=class extends Sn{constructor(t,e,n,i){super(t,e,n,i)}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=t*i*3+i;for(let r=0;r!==i;r++)e[r]=n[s+r];return e}interpolate_(t,e,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,l=o*2,c=o*3,h=i-e,u=(n-e)/h,f=u*u,d=f*u,m=t*c,_=m-c,x=-2*d+3*f,y=d-f,w=1-x,R=y-f+u;for(let A=0;A!==o;A++){let E=r[_+A+o],S=r[_+A+l]*h,I=r[m+A+o],P=r[m+A]*h;s[A]=w*E+R*S+x*I+y*P}return s}},Yp=new Jt,Pl=class extends Mo{interpolate_(t,e,n,i){let s=super.interpolate_(t,e,n,i);return Yp.fromArray(s).normalize().toArray(s),s}},Be={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},hs={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},fh={9728:Zi,9729:as,9984:qa,9985:Za,9986:Ya,9987:sr},dh={33071:li,33648:Ls,10497:bn},ol={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Ll={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Kn={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Zp={CUBICSPLINE:void 0,LINEAR:fi,STEP:ui},al={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function Kp(a){return a.DefaultMaterial===void 0&&(a.DefaultMaterial=new $e({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Yi})),a.DefaultMaterial}function bi(a,t,e){for(let n in e.extensions)a[n]===void 0&&(t.userData.gltfExtensions=t.userData.gltfExtensions||{},t.userData.gltfExtensions[n]=e.extensions[n])}function ln(a,t){t.extras!==void 0&&(typeof t.extras=="object"?Object.assign(a.userData,t.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+t.extras))}function Jp(a,t,e){let n=!1,i=!1,s=!1;for(let c=0,h=t.length;c<h;c++){let u=t[c];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(i=!0),u.COLOR_0!==void 0&&(s=!0),n&&i&&s)break}if(!n&&!i&&!s)return Promise.resolve(a);let r=[],o=[],l=[];for(let c=0,h=t.length;c<h;c++){let u=t[c];if(n){let f=u.POSITION!==void 0?e.getDependency("accessor",u.POSITION):a.attributes.position;r.push(f)}if(i){let f=u.NORMAL!==void 0?e.getDependency("accessor",u.NORMAL):a.attributes.normal;o.push(f)}if(s){let f=u.COLOR_0!==void 0?e.getDependency("accessor",u.COLOR_0):a.attributes.color;l.push(f)}}return Promise.all([Promise.all(r),Promise.all(o),Promise.all(l)]).then(function(c){let h=c[0],u=c[1],f=c[2];return n&&(a.morphAttributes.position=h),i&&(a.morphAttributes.normal=u),s&&(a.morphAttributes.color=f),a.morphTargetsRelative=!0,a})}function $p(a,t){if(a.updateMorphTargets(),t.weights!==void 0)for(let e=0,n=t.weights.length;e<n;e++)a.morphTargetInfluences[e]=t.weights[e];if(t.extras&&Array.isArray(t.extras.targetNames)){let e=t.extras.targetNames;if(a.morphTargetInfluences.length===e.length){a.morphTargetDictionary={};for(let n=0,i=e.length;n<i;n++)a.morphTargetDictionary[e[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function jp(a){let t,e=a.extensions&&a.extensions[vt.KHR_DRACO_MESH_COMPRESSION];if(e?t="draco:"+e.bufferView+":"+e.indices+":"+ll(e.attributes):t=a.indices+":"+ll(a.attributes)+":"+a.mode,a.targets!==void 0)for(let n=0,i=a.targets.length;n<i;n++)t+=":"+ll(a.targets[n]);return t}function ll(a){let t="",e=Object.keys(a).sort();for(let n=0,i=e.length;n<i;n++)t+=e[n]+":"+a[e[n]]+";";return t}function Dl(a){switch(a){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function Qp(a){return a.search(/\.jpe?g($|\?)/i)>0||a.search(/^data\:image\/jpeg/)===0?"image/jpeg":a.search(/\.webp($|\?)/i)>0||a.search(/^data\:image\/webp/)===0?"image/webp":a.search(/\.ktx2($|\?)/i)>0||a.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var tm=new ft,Nl=class{constructor(t={},e={}){this.json=t,this.extensions={},this.plugins={},this.options=e,this.cache=new qp,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,i=-1,s=!1,r=-1;if(typeof navigator<"u"){let o=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(o)===!0;let l=o.match(/Version\/(\d+)/);i=n&&l?parseInt(l[1],10):-1,s=o.indexOf("Firefox")>-1,r=s?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&i<17||s&&r<98?this.textureLoader=new vi(this.options.manager):this.textureLoader=new er(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new ss(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(t){this.extensions=t}setPlugins(t){this.plugins=t}parse(t,e){let n=this,i=this.json,s=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(r){return r._markDefs&&r._markDefs()}),Promise.all(this._invokeAll(function(r){return r.beforeRoot&&r.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(r){let o={scene:r[0][i.scene||0],scenes:r[0],animations:r[1],cameras:r[2],asset:i.asset,parser:n,userData:{}};return bi(s,o,i),ln(o,i),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(o)})).then(function(){for(let l of o.scenes)l.updateMatrixWorld();t(o)})}).catch(e)}_markDefs(){let t=this.json.nodes||[],e=this.json.skins||[],n=this.json.meshes||[];for(let i=0,s=e.length;i<s;i++){let r=e[i].joints;for(let o=0,l=r.length;o<l;o++)t[r[o]].isBone=!0}for(let i=0,s=t.length;i<s;i++){let r=t[i];r.mesh!==void 0&&(this._addNodeRef(this.meshCache,r.mesh),r.skin!==void 0&&(n[r.mesh].isSkinnedMesh=!0)),r.camera!==void 0&&this._addNodeRef(this.cameraCache,r.camera)}}_addNodeRef(t,e){e!==void 0&&(t.refs[e]===void 0&&(t.refs[e]=t.uses[e]=0),t.refs[e]++)}_getNodeRef(t,e,n){if(t.refs[e]<=1)return n;let i=n.clone(),s=(r,o)=>{let l=this.associations.get(r);l!=null&&this.associations.set(o,l);for(let[c,h]of r.children.entries())s(h,o.children[c])};return s(n,i),i.name+="_instance_"+t.uses[e]++,i}_invokeOne(t){let e=Object.values(this.plugins);e.push(this);for(let n=0;n<e.length;n++){let i=t(e[n]);if(i)return i}return null}_invokeAll(t){let e=Object.values(this.plugins);e.unshift(this);let n=[];for(let i=0;i<e.length;i++){let s=t(e[i]);s&&n.push(s)}return n}getDependency(t,e){let n=t+":"+e,i=this.cache.get(n);if(!i){switch(t){case"scene":i=this.loadScene(e);break;case"node":i=this._invokeOne(function(s){return s.loadNode&&s.loadNode(e)});break;case"mesh":i=this._invokeOne(function(s){return s.loadMesh&&s.loadMesh(e)});break;case"accessor":i=this.loadAccessor(e);break;case"bufferView":i=this._invokeOne(function(s){return s.loadBufferView&&s.loadBufferView(e)});break;case"buffer":i=this.loadBuffer(e);break;case"material":i=this._invokeOne(function(s){return s.loadMaterial&&s.loadMaterial(e)});break;case"texture":i=this._invokeOne(function(s){return s.loadTexture&&s.loadTexture(e)});break;case"skin":i=this.loadSkin(e);break;case"animation":i=this._invokeOne(function(s){return s.loadAnimation&&s.loadAnimation(e)});break;case"camera":i=this.loadCamera(e);break;default:if(i=this._invokeOne(function(s){return s!=this&&s.getDependency&&s.getDependency(t,e)}),!i)throw new Error("Unknown type: "+t);break}this.cache.add(n,i)}return i}getDependencies(t){let e=this.cache.get(t);if(!e){let n=this,i=this.json[t+(t==="mesh"?"es":"s")]||[];e=Promise.all(i.map(function(s,r){return n.getDependency(t,r)})),this.cache.add(t,e)}return e}loadBuffer(t){let e=this.json.buffers[t],n=this.fileLoader;if(e.type&&e.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+e.type+" buffer type is not supported.");if(e.uri===void 0&&t===0)return Promise.resolve(this.extensions[vt.KHR_BINARY_GLTF].body);let i=this.options;return new Promise(function(s,r){n.load(An.resolveURL(e.uri,i.path),s,void 0,function(){r(new Error('THREE.GLTFLoader: Failed to load buffer "'+e.uri+'".'))})})}loadBufferView(t){let e=this.json.bufferViews[t];return this.getDependency("buffer",e.buffer).then(function(n){let i=e.byteLength||0,s=e.byteOffset||0;return n.slice(s,s+i)})}loadAccessor(t){let e=this,n=this.json,i=this.json.accessors[t];if(i.bufferView===void 0&&i.sparse===void 0){let r=ol[i.type],o=hs[i.componentType],l=i.normalized===!0,c=new o(i.count*r);return Promise.resolve(new $t(c,r,l))}let s=[];return i.bufferView!==void 0?s.push(this.getDependency("bufferView",i.bufferView)):s.push(null),i.sparse!==void 0&&(s.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),s.push(this.getDependency("bufferView",i.sparse.values.bufferView))),Promise.all(s).then(function(r){let o=r[0],l=ol[i.type],c=hs[i.componentType],h=c.BYTES_PER_ELEMENT,u=h*l,f=i.byteOffset||0,d=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,m=i.normalized===!0,_,x;if(d&&d!==u){let y=Math.floor(f/d),w="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+y+":"+i.count,R=e.cache.get(w);R||(_=new c(o,y*d,i.count*d/h),R=new Ji(_,d/h),e.cache.add(w,R)),x=new $i(R,l,f%d/h,m)}else o===null?_=new c(i.count*l):_=new c(o,f,i.count*l),x=new $t(_,l,m);if(i.sparse!==void 0){let y=ol.SCALAR,w=hs[i.sparse.indices.componentType],R=i.sparse.indices.byteOffset||0,A=i.sparse.values.byteOffset||0,E=new w(r[1],R,i.sparse.count*y),S=new c(r[2],A,i.sparse.count*l);o!==null&&(x=new $t(x.array.slice(),x.itemSize,x.normalized)),x.normalized=!1;for(let I=0,P=E.length;I<P;I++){let z=E[I];if(x.setX(z,S[I*l]),l>=2&&x.setY(z,S[I*l+1]),l>=3&&x.setZ(z,S[I*l+2]),l>=4&&x.setW(z,S[I*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}x.normalized=m}return x})}loadTexture(t){let e=this.json,n=this.options,s=e.textures[t].source,r=e.images[s],o=this.textureLoader;if(r.uri){let l=n.manager.getHandler(r.uri);l!==null&&(o=l)}return this.loadTextureImage(t,s,o)}loadTextureImage(t,e,n){let i=this,s=this.json,r=s.textures[t],o=s.images[e],l=(o.uri||o.bufferView)+":"+r.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(e,n).then(function(h){h.flipY=!1,h.name=r.name||o.name||"",h.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(h.name=o.uri);let f=(s.samplers||{})[r.sampler]||{};return h.magFilter=fh[f.magFilter]||as,h.minFilter=fh[f.minFilter]||sr,h.wrapS=dh[f.wrapS]||bn,h.wrapT=dh[f.wrapT]||bn,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==Zi&&h.minFilter!==as,i.associations.set(h,{textures:t}),h}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(t,e){let n=this,i=this.json,s=this.options;if(this.sourceCache[t]!==void 0)return this.sourceCache[t].then(u=>u.clone());let r=i.images[t],o=self.URL||self.webkitURL,l=r.uri||"",c=!1;if(r.bufferView!==void 0)l=n.getDependency("bufferView",r.bufferView).then(function(u){c=!0;let f=new Blob([u],{type:r.mimeType});return l=o.createObjectURL(f),l});else if(r.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+t+" is missing URI and bufferView");let h=Promise.resolve(l).then(function(u){return new Promise(function(f,d){let m=f;e.isImageBitmapLoader===!0&&(m=function(_){let x=new ze(_);x.needsUpdate=!0,f(x)}),e.load(An.resolveURL(u,s.path),m,void 0,d)})}).then(function(u){return c===!0&&o.revokeObjectURL(l),ln(u,r),u.userData.mimeType=r.mimeType||Qp(r.uri),u}).catch(function(u){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),u});return this.sourceCache[t]=h,h}assignTexture(t,e,n,i){let s=this;return this.getDependency("texture",n.index).then(function(r){if(!r)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(r=r.clone(),r.channel=n.texCoord),s.extensions[vt.KHR_TEXTURE_TRANSFORM]){let o=n.extensions!==void 0?n.extensions[vt.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let l=s.associations.get(r);r=s.extensions[vt.KHR_TEXTURE_TRANSFORM].extendTexture(r,o),s.associations.set(r,l)}}return i!==void 0&&(r.colorSpace=i),t[e]=r,r})}assignFinalMaterial(t){let e=t.geometry,n=t.material,i=e.attributes.tangent===void 0,s=e.attributes.color!==void 0,r=e.attributes.normal===void 0;if(t.isPoints){let o="PointsMaterial:"+n.uuid,l=this.cache.get(o);l||(l=new Qi,Oe.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(o,l)),n=l}else if(t.isLine){let o="LineBasicMaterial:"+n.uuid,l=this.cache.get(o);l||(l=new Yn,Oe.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(o,l)),n=l}if(i||s||r){let o="ClonedMaterial:"+n.uuid+":";i&&(o+="derivative-tangents:"),s&&(o+="vertex-colors:"),r&&(o+="flat-shading:");let l=this.cache.get(o);l||(l=n.clone(),s&&(l.vertexColors=!0),r&&(l.flatShading=!0),i&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(o,l),this.associations.set(l,this.associations.get(n))),n=l}t.material=n}getMaterialType(){return $e}loadMaterial(t){let e=this,n=this.json,i=this.extensions,s=n.materials[t],r,o={},l=s.extensions||{},c=[];if(l[vt.KHR_MATERIALS_UNLIT]){let u=i[vt.KHR_MATERIALS_UNLIT];r=u.getMaterialType(),c.push(u.extendParams(o,s,e))}else{let u=s.pbrMetallicRoughness||{};if(o.color=new pt(1,1,1),o.opacity=1,Array.isArray(u.baseColorFactor)){let f=u.baseColorFactor;o.color.setRGB(f[0],f[1],f[2],Re),o.opacity=f[3]}u.baseColorTexture!==void 0&&c.push(e.assignTexture(o,"map",u.baseColorTexture,Wt)),o.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,o.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(c.push(e.assignTexture(o,"metalnessMap",u.metallicRoughnessTexture)),c.push(e.assignTexture(o,"roughnessMap",u.metallicRoughnessTexture))),r=this._invokeOne(function(f){return f.getMaterialType&&f.getMaterialType(t)}),c.push(Promise.all(this._invokeAll(function(f){return f.extendMaterialParams&&f.extendMaterialParams(t,o)})))}s.doubleSided===!0&&(o.side=ir);let h=s.alphaMode||al.OPAQUE;if(h===al.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,h===al.MASK&&(o.alphaTest=s.alphaCutoff!==void 0?s.alphaCutoff:.5)),s.normalTexture!==void 0&&r!==Dt&&(c.push(e.assignTexture(o,"normalMap",s.normalTexture)),o.normalScale=new rt(1,1),s.normalTexture.scale!==void 0)){let u=s.normalTexture.scale;o.normalScale.set(u,u)}if(s.occlusionTexture!==void 0&&r!==Dt&&(c.push(e.assignTexture(o,"aoMap",s.occlusionTexture)),s.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=s.occlusionTexture.strength)),s.emissiveFactor!==void 0&&r!==Dt){let u=s.emissiveFactor;o.emissive=new pt().setRGB(u[0],u[1],u[2],Re)}return s.emissiveTexture!==void 0&&r!==Dt&&c.push(e.assignTexture(o,"emissiveMap",s.emissiveTexture,Wt)),Promise.all(c).then(function(){let u=new r(o);return s.name&&(u.name=s.name),ln(u,s),e.associations.set(u,{materials:t}),s.extensions&&bi(i,u,s),u})}createUniqueName(t){let e=Pt.sanitizeNodeName(t||"");return e in this.nodeNamesUsed?e+"_"+ ++this.nodeNamesUsed[e]:(this.nodeNamesUsed[e]=0,e)}loadGeometries(t){let e=this,n=this.extensions,i=this.primitiveCache;function s(o){return n[vt.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,e).then(function(l){return ph(l,o,e)})}let r=[];for(let o=0,l=t.length;o<l;o++){let c=t[o],h=jp(c),u=i[h];if(u)r.push(u.promise);else{let f;c.extensions&&c.extensions[vt.KHR_DRACO_MESH_COMPRESSION]?f=s(c):f=ph(new jt,c,e),i[h]={primitive:c,promise:f},r.push(f)}}return Promise.all(r)}loadMesh(t){let e=this,n=this.json,i=this.extensions,s=n.meshes[t],r=s.primitives,o=[];for(let l=0,c=r.length;l<c;l++){let h=r[l].material===void 0?Kp(this.cache):this.getDependency("material",r[l].material);o.push(h)}return o.push(e.loadGeometries(r)),Promise.all(o).then(function(l){let c=l.slice(0,l.length-1),h=l[l.length-1],u=[];for(let d=0,m=h.length;d<m;d++){let _=h[d],x=r[d],y,w=c[d];if(x.mode===Be.TRIANGLES||x.mode===Be.TRIANGLE_STRIP||x.mode===Be.TRIANGLE_FAN||x.mode===void 0)y=s.isSkinnedMesh===!0?new Us(_,w):new Ut(_,w),y.isSkinnedMesh===!0&&y.normalizeSkinWeights(),x.mode===Be.TRIANGLE_STRIP?y.geometry=rl(y.geometry,rr):x.mode===Be.TRIANGLE_FAN&&(y.geometry=rl(y.geometry,ls));else if(x.mode===Be.LINES)y=new gi(_,w);else if(x.mode===Be.LINE_STRIP)y=new mi(_,w);else if(x.mode===Be.LINE_LOOP)y=new Fs(_,w);else if(x.mode===Be.POINTS)y=new Bs(_,w);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+x.mode);Object.keys(y.geometry.morphAttributes).length>0&&$p(y,s),y.name=e.createUniqueName(s.name||"mesh_"+t),ln(y,s),x.extensions&&bi(i,y,x),e.assignFinalMaterial(y),u.push(y)}for(let d=0,m=u.length;d<m;d++)e.associations.set(u[d],{meshes:t,primitives:d});if(u.length===1)return s.extensions&&bi(i,u[0],s),u[0];let f=new yt;s.extensions&&bi(i,f,s),e.associations.set(f,{meshes:t});for(let d=0,m=u.length;d<m;d++)f.add(u[d]);return f})}loadCamera(t){let e,n=this.json.cameras[t],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?e=new pi(el.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2e6):n.type==="orthographic"&&(e=new os(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar)),n.name&&(e.name=this.createUniqueName(n.name)),ln(e,n),Promise.resolve(e)}loadSkin(t){let e=this.json.skins[t],n=[];for(let i=0,s=e.joints.length;i<s;i++)n.push(this._loadNodeShallow(e.joints[i]));return e.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",e.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(i){let s=i.pop(),r=i,o=[],l=[];for(let c=0,h=r.length;c<h;c++){let u=r[c];if(u){o.push(u);let f=new ft;s!==null&&f.fromArray(s.array,c*16),l.push(f)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',e.joints[c])}return new Os(o,l)})}loadAnimation(t){let e=this.json,n=this,i=e.animations[t],s=i.name?i.name:"animation_"+t,r=[],o=[],l=[],c=[],h=[];for(let u=0,f=i.channels.length;u<f;u++){let d=i.channels[u],m=i.samplers[d.sampler],_=d.target,x=_.node,y=i.parameters!==void 0?i.parameters[m.input]:m.input,w=i.parameters!==void 0?i.parameters[m.output]:m.output;_.node!==void 0&&(r.push(this.getDependency("node",x)),o.push(this.getDependency("accessor",y)),l.push(this.getDependency("accessor",w)),c.push(m),h.push(_))}return Promise.all([Promise.all(r),Promise.all(o),Promise.all(l),Promise.all(c),Promise.all(h)]).then(function(u){let f=u[0],d=u[1],m=u[2],_=u[3],x=u[4],y=[];for(let R=0,A=f.length;R<A;R++){let E=f[R],S=d[R],I=m[R],P=_[R],z=x[R];if(E===void 0)continue;E.updateMatrix&&E.updateMatrix();let V=n._createAnimationTracks(E,S,I,P,z);if(V)for(let j=0;j<V.length;j++)y.push(V[j])}let w=new yi(s,void 0,y);return ln(w,i),w})}createNodeMesh(t){let e=this.json,n=this,i=e.nodes[t];return i.mesh===void 0?null:n.getDependency("mesh",i.mesh).then(function(s){let r=n._getNodeRef(n.meshCache,i.mesh,s);return i.weights!==void 0&&r.traverse(function(o){if(o.isMesh)for(let l=0,c=i.weights.length;l<c;l++)o.morphTargetInfluences[l]=i.weights[l]}),r})}loadNode(t){let e=this.json,n=this,i=e.nodes[t],s=n._loadNodeShallow(t),r=[],o=i.children||[];for(let c=0,h=o.length;c<h;c++)r.push(n.getDependency("node",o[c]));let l=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([s,Promise.all(r),l]).then(function(c){let h=c[0],u=c[1],f=c[2];f!==null&&h.traverse(function(d){d.isSkinnedMesh&&d.bind(f,tm)});for(let d=0,m=u.length;d<m;d++)h.add(u[d]);return h})}_loadNodeShallow(t){let e=this.json,n=this.extensions,i=this;if(this.nodeCache[t]!==void 0)return this.nodeCache[t];let s=e.nodes[t],r=s.name?i.createUniqueName(s.name):"",o=[],l=i._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(t)});return l&&o.push(l),s.camera!==void 0&&o.push(i.getDependency("camera",s.camera).then(function(c){return i._getNodeRef(i.cameraCache,s.camera,c)})),i._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(t)}).forEach(function(c){o.push(c)}),this.nodeCache[t]=Promise.all(o).then(function(c){let h;if(s.isBone===!0?h=new ji:c.length>1?h=new yt:c.length===1?h=c[0]:h=new Ot,h!==c[0])for(let u=0,f=c.length;u<f;u++)h.add(c[u]);if(s.name&&(h.userData.name=s.name,h.name=r),ln(h,s),s.extensions&&bi(n,h,s),s.matrix!==void 0){let u=new ft;u.fromArray(s.matrix),h.applyMatrix4(u)}else s.translation!==void 0&&h.position.fromArray(s.translation),s.rotation!==void 0&&h.quaternion.fromArray(s.rotation),s.scale!==void 0&&h.scale.fromArray(s.scale);if(!i.associations.has(h))i.associations.set(h,{});else if(s.mesh!==void 0&&i.meshCache.refs[s.mesh]>1){let u=i.associations.get(h);i.associations.set(h,{...u})}return i.associations.get(h).nodes=t,h}),this.nodeCache[t]}loadScene(t){let e=this.extensions,n=this.json.scenes[t],i=this,s=new yt;n.name&&(s.name=i.createUniqueName(n.name)),ln(s,n),n.extensions&&bi(e,s,n);let r=n.nodes||[],o=[];for(let l=0,c=r.length;l<c;l++)o.push(i.getDependency("node",r[l]));return Promise.all(o).then(function(l){for(let h=0,u=l.length;h<u;h++)s.add(l[h]);let c=h=>{let u=new Map;for(let[f,d]of i.associations)(f instanceof Oe||f instanceof ze)&&u.set(f,d);return h.traverse(f=>{let d=i.associations.get(f);d!=null&&u.set(f,d)}),u};return i.associations=c(s),s})}_createAnimationTracks(t,e,n,i,s){let r=[],o=t.name?t.name:t.uuid,l=[];Kn[s.path]===Kn.weights?t.traverse(function(f){f.morphTargetInfluences&&l.push(f.name?f.name:f.uuid)}):l.push(o);let c;switch(Kn[s.path]){case Kn.weights:c=sn;break;case Kn.rotation:c=rn;break;case Kn.translation:case Kn.scale:c=on;break;default:switch(n.itemSize){case 1:c=sn;break;case 2:case 3:default:c=on;break}break}let h=i.interpolation!==void 0?Zp[i.interpolation]:fi,u=this._getArrayFromAccessor(n);for(let f=0,d=l.length;f<d;f++){let m=new c(l[f]+"."+Kn[s.path],e.array,u,h);i.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(m),r.push(m)}return r}_getArrayFromAccessor(t){let e=t.array;if(t.normalized){let n=Dl(e.constructor),i=new Float32Array(e.length);for(let s=0,r=e.length;s<r;s++)i[s]=e[s]*n;e=i}return e}_createCubicSplineTrackInterpolant(t){t.createInterpolant=function(n){let i=this instanceof rn?Pl:Mo;return new i(this.times,this.values,this.getValueSize()/3,n)},t.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function em(a,t,e){let n=t.attributes,i=new xe;if(n.POSITION!==void 0){let o=e.json.accessors[n.POSITION],l=o.min,c=o.max;if(l!==void 0&&c!==void 0){if(i.set(new D(l[0],l[1],l[2]),new D(c[0],c[1],c[2])),o.normalized){let h=Dl(hs[o.componentType]);i.min.multiplyScalar(h),i.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let s=t.targets;if(s!==void 0){let o=new D,l=new D;for(let c=0,h=s.length;c<h;c++){let u=s[c];if(u.POSITION!==void 0){let f=e.json.accessors[u.POSITION],d=f.min,m=f.max;if(d!==void 0&&m!==void 0){if(l.setX(Math.max(Math.abs(d[0]),Math.abs(m[0]))),l.setY(Math.max(Math.abs(d[1]),Math.abs(m[1]))),l.setZ(Math.max(Math.abs(d[2]),Math.abs(m[2]))),f.normalized){let _=Dl(hs[f.componentType]);l.multiplyScalar(_)}o.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}i.expandByVector(o)}a.boundingBox=i;let r=new Me;i.getCenter(r.center),r.radius=i.min.distanceTo(i.max)/2,a.boundingSphere=r}function ph(a,t,e){let n=t.attributes,i=[];function s(r,o){return e.getDependency("accessor",r).then(function(l){a.setAttribute(o,l)})}for(let r in n){let o=Ll[r]||r.toLowerCase();o in a.attributes||i.push(s(n[r],o))}if(t.indices!==void 0&&!a.index){let r=e.getDependency("accessor",t.indices).then(function(o){a.setIndex(o)});i.push(r)}return ge.workingColorSpace!==Re&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${ge.workingColorSpace}" not supported.`),ln(a,t),em(a,t,e),Promise.all(i).then(function(){return t.targets!==void 0?Jp(a,t.targets,e):a})}var Le={};Le.supported=!0;Le.ready=Promise.resolve();function Pe(a){if(!a)throw new Error("Assertion failed")}function bo(a){return a>>>1^-(a&1)}Le.decodeVertexBuffer=(a,t,e,n,i)=>{Pe(n[0]===160||n[0]===161);let s=n[0]&15,r=Math.min(8192/e&-16,256),o=new Uint8Array(r*e),l=s===0?e:e+e/4,c=n.length-l,h=n.slice(c,c+e),u=s===0?null:n.slice(c+e,c+l),f=1,d=[[0,2,4,8],[0,1,2,4],[1,2,4,8]];for(let _=0;_<t;_+=r){let x=Math.min(t-_,r),y=(x+15&-16)>>>4,w=(y+3&-4)>>>2,R=f;f+=s===0?0:e/4,o.fill(0);for(let A=0;A<e;A++){let E=A*x,S=s===0?0:n[R+(A>>>2)]>>>((A&3)<<1)&3;if(S===2)continue;if(S===3){o.set(n.subarray(f,f+x),E),f+=x;continue}let I=f;f+=w;for(let P=0;P<y;P++){let z=n[I+(P>>>2)]>>>((P&3)<<1)&3,V=d[s===0?0:S+1][z],j=E+(P<<4);if(V!==0)if(V===1){let Y=f;f+=2;for(let W=0;W<16;W++){let U=W&7,B=n[Y+(W>>>3)]>>>U&1;B===1&&(B=n[f++]),o[j+W]=B}}else if(V===2){let Y=f;f+=4;for(let W=0;W<16;W++){let U=6-((W&3)<<1),B=n[Y+(W>>>2)]>>>U&3;B===3&&(B=n[f++]),o[j+W]=B}}else if(V===4){let Y=f;f+=8;for(let W=0;W<16;W++){let U=4-((W&1)<<2),B=n[Y+(W>>>1)]>>>U&15;B===15&&(B=n[f++]),o[j+W]=B}}else o.set(n.subarray(f,f+16),j),f+=16}}for(let A=0;A<x;A++){let E=_+A;for(let S=0;S<e;S+=4){let I=s===0?0:u[S>>>2]&3;if(Pe(I!==3),I===0)for(let P=S;P<S+4;P++){let z=bo(o[P*x+A]),V=h[P]+z&255,j=E*e+P;a[j]=h[P]=V}else if(I===1)for(let P=S;P<S+4;P+=2){let z=bo(o[P*x+A]+(o[(P+1)*x+A]<<8)),V=h[P]+(h[P+1]<<8);V=V+z&65535;let j=E*e+P;a[j]=h[P]=V&255,a[j+1]=h[P+1]=V>>>8}else if(I===2){let P=S,z=o[P*x+A]+(o[(P+1)*x+A]<<8)+(o[(P+2)*x+A]<<16)+(o[(P+3)*x+A]<<24),V=h[P]+(h[P+1]<<8)+(h[P+2]<<16)+(h[P+3]<<24),j=u[S>>>2]>>>4;V=V^(z>>>j|z<<32-j);let Y=E*e+P;a[Y]=h[P]=V&255,a[Y+1]=h[P+1]=V>>>8&255,a[Y+2]=h[P+2]=V>>>16&255,a[Y+3]=h[P+3]=V>>>24}}}}let m=Math.max(l,s===0?32:24);if(Pe(f==n.length-m),i==="OCTAHEDRAL"){Pe(e===4||e===8);let _=new(e===4?Int8Array:Int16Array)(a.buffer,a.byteOffset,t*4),x=e===4?127:32767;for(let y=0;y<t*4;y+=4){let w=_[y+0],R=_[y+1],A=_[y+2];w/=A,R/=A;let E=1-Math.abs(w)-Math.abs(R),S=Math.max(-E,0);w-=w>=0?S:-S,R-=R>=0?S:-S;let I=x/Math.sqrt(w*w+R*R+E*E);_[y+0]=Math.round(w*I),_[y+1]=Math.round(R*I),_[y+2]=Math.round(E*I)}}else if(i==="QUATERNION"){Pe(e===8);let _=new Int16Array(a.buffer,a.byteOffset,t*4);for(let x=0;x<t*4;x+=4){let y=_[x+3],w=y&3,R=Math.SQRT1_2/(y|3),A=_[x+0]*R,E=_[x+1]*R,S=_[x+2]*R,I=Math.sqrt(Math.max(0,1-A*A-E*E-S*S));_[x+(w+1)%4]=Math.round(A*32767),_[x+(w+2)%4]=Math.round(E*32767),_[x+(w+3)%4]=Math.round(S*32767),_[x+(w+0)%4]=Math.round(I*32767)}}else if(i==="EXPONENTIAL"){Pe((e&3)===0);let _=new Uint32Array(1),x=new Float32Array(_.buffer),y=new Int32Array(a.buffer,a.byteOffset,t*(e/4)),w=new Float32Array(a.buffer,a.byteOffset,t*(e/4));for(let R=0;R<t*(e/4);R++){let A=y[R],E=A>>24,S=A<<8>>8;_[0]=E+127<<23,w[R]=x[0]*S}}else if(i==="COLOR"){Pe(e===4||e===8);let _=(1<<e*2)-1,x=new(e===4?Uint8Array:Uint16Array)(a.buffer,a.byteOffset,t*4),y=new(e===4?Int8Array:Int16Array)(a.buffer,a.byteOffset,t*4);for(let w=0;w<t*4;w+=4){let R=x[w+0],A=y[w+1],E=y[w+2],S=x[w+3],P=(1<<31-Math.clz32(S)+1)-1,z=R+A-E,V=R+E,j=R-A-E,Y=S&P>>1;Y=Y<<1|Y&1;let W=_/P;x[w+0]=Math.round(z*W),x[w+1]=Math.round(V*W),x[w+2]=Math.round(j*W),x[w+3]=Math.round(Y*W)}}};function Si(a,t){return a[a.offset-1-t&a.length-1]}function Qt(a,t){let e=a.offset;a[e]=t,a.offset=e+1&a.length-1}Le.decodeIndexBuffer=(a,t,e,n)=>{Pe(n[0]===225),Pe(t%3===0),Pe(e===2||e===4);let i;e===2?i=new Uint16Array(a.buffer):i=new Uint32Array(a.buffer);let s=t/3,r=1,o=r+s,l=n.length-16;function c(){let x=0;for(let y=0;;y+=7){let w=n[o++];if(x|=(w&127)<<y,w<128)return x}}let h=0,u=0,f=new Uint32Array(32),d=new Uint32Array(16);f.offset=0,d.offset=0;function m(x){return u+=bo(x)}let _=0;for(let x=0;x<s;x++){let y=n[r++],w=y>>>4,R=y&15;if(w<15){let A=Si(f,(w<<1)+0),E=Si(f,(w<<1)+1),S=-1;if(R===0)S=h++,Qt(d,S);else if(R<13)S=Si(d,R);else if(R===13)S=--u,Qt(d,S);else if(R===14)S=++u,Qt(d,S);else if(R===15){let I=c();S=m(I),Qt(d,S)}Qt(f,E),Qt(f,S),Qt(f,S),Qt(f,A),i[_++]=A,i[_++]=E,i[_++]=S}else{let A=-1,E=-1,S=-1;if(R<14){let I=n[l+R],P=I>>>4,z=I&15;A=h++,P===0?E=h++:E=Si(d,P-1),z===0?S=h++:S=Si(d,z-1),Qt(d,A),P===0&&Qt(d,E),z===0&&Qt(d,S)}else{let I=n[o++];I===0&&(h=0);let P=I>>>4,z=I&15;R===14?A=h++:A=m(c()),P===0?E=h++:P===15?E=m(c()):E=Si(d,P-1),z===0?S=h++:z===15?S=m(c()):S=Si(d,z-1),Qt(d,A),(P===0||P===15)&&Qt(d,E),(z===0||z===15)&&Qt(d,S)}Qt(f,A),Qt(f,E),Qt(f,E),Qt(f,S),Qt(f,S),Qt(f,A),i[_++]=A,i[_++]=E,i[_++]=S}}};Le.decodeIndexSequence=(a,t,e,n)=>{Pe(n[0]===209),Pe(e===2||e===4);let i;e===2?i=new Uint16Array(a.buffer):i=new Uint32Array(a.buffer);let s=1;function r(){let l=0;for(let c=0;;c+=7){let h=n[s++];if(l|=(h&127)<<c,h<128)return l}}let o=new Uint32Array(2);for(let l=0;l<t;l++){let c=r(),h=c&1,u=bo(c>>>1);i[l]=o[h]+=u}};Le.decodeGltfBuffer=(a,t,e,n,i,s)=>{let r={ATTRIBUTES:Le.decodeVertexBuffer,TRIANGLES:Le.decodeIndexBuffer,INDICES:Le.decodeIndexSequence};Pe(r[i]!==void 0),r[i](a,t,e,n,s)};Le.decodeGltfBufferAsync=(a,t,e,n,i)=>{let s=new Uint8Array(a*t);return Le.decodeGltfBuffer(s,a,t,e,n,i),Promise.resolve(s)};var Xt=typeof window<"u"&&window.RT&&window.RT.site||null,bt=Xt?Xt.blocks.map(a=>{let t=a.door.angle,e=Math.sin(t),n=Math.cos(t);return{x:a.door.x-e*9,z:a.door.z-n*9,code:a.code,rot:t,L:a.door.L}}):[{x:-42,z:-2,code:"A",rot:0,L:24},{x:0,z:-19,code:"B",rot:0,L:24},{x:42,z:-1,code:"C",rot:0,L:24}],De=(a,t,e)=>{let n=Math.cos(a.rot),i=Math.sin(a.rot);return[a.x+t*n+e*i,a.z-t*i+e*n]},ue=(a,t,e)=>{let n=Math.cos(a.rot),i=Math.sin(a.rot),s=t-a.x,r=e-a.z;return[s*n-r*i,s*i+r*n]};function zl(a,t){let e=t.x0!=null?{x:(t.x0+t.x1)/2,z:(t.z0+t.z1)/2,hx:(t.x1-t.x0)/2,hz:(t.z1-t.z0)/2}:t,[n,i]=De(a,e.x,e.z);return{x:n,z:i,hx:e.hx,hz:e.hz,rot:a.rot}}var Ol={x:14.5,z:11.5},Nt=Xt?{x:Xt.px,z:Xt.pz}:{x:69,z:45},wt=Xt?{x:Xt.road.x,z:Xt.road.z,half:Xt.road.half||6,lane:2.56}:{x:75,z:51,half:6,lane:2.56},cn=Xt?null:{x:0,z:21,r:8.7},gh=(a,t)=>a?{x:a.x,z:a.z,hx:a.hx,hz:a.hz}:t,gt=Xt?gh(Xt.field,null):{x:-41,z:-29.5,hx:12.5,hz:8},Rt=Xt?gh(Xt.play,null):{x:41,z:-29.5,hx:12,hz:8},qt={x:30,z:Nt.z-1.8},So=(a,t,e)=>Xt?Xt.busy(a,t,e):!1,we=Xt?Xt.blocks.map(a=>a.ground):null,xh=(a,t,e)=>{let n=!1;for(let i=0,s=a.length-1;i<a.length;s=i++)a[i].z>e!=a[s].z>e&&t<(a[s].x-a[i].x)*(e-a[i].z)/(a[s].z-a[i].z)+a[i].x&&(n=!n);return n},_h=(a,t,e)=>{let n=1e9;for(let i=0;i<a.length;i++){let s=a[i],r=a[(i+1)%a.length],o=r.x-s.x,l=r.z-s.z,c=Math.max(0,Math.min(1,((t-s.x)*o+(e-s.z)*l)/(o*o+l*l||1)));n=Math.min(n,Math.hypot(t-s.x-o*c,e-s.z-l*c))}return n},ar=1.62,wo=(a,t,e)=>!!we&&we.some(n=>xh(n,a,t)||_h(n,a,t)<e),En=6.05,wi=2.95;function nm(a,t){if(!t)return{lobby:0,shops:[-1,1].map(c=>({side:c,x:c*9,dz:0}))};let e=c=>{let h=4.4;for(;h<En*2;h+=.05)for(let u=-3.1;u<=8.3;u+=.3){let[f,d]=De(a,c*h,u);if(!xh(t,f,d)&&_h(t,f,d)>ar-.12)return h-.05}return h},n=e(1),i=e(-1),s=n<En&&i>=2*En-n?n-En:i<En&&n>=2*En-i?En-i:0,r=t.map(c=>ue(a,c.x,c.z)),o=r.reduce((c,h)=>c+h[1],0)/r.length,l=[];for(let c of[-1,1]){let h=null;r.forEach((u,f)=>{let d=r[(f+1)%r.length],m=Math.min(u[0],d[0]),_=Math.max(u[0],d[0]),x=(u[1]+d[1])/2;if(Math.abs(u[1]-d[1])>.05||_-m<wi*2||x<o)return;let y=c*s>0?En+Math.abs(s):En-Math.abs(s),w=c>0?Math.max(m+wi,y+wi+.1):Math.min(_-wi,-y-wi-.1);w<m+wi-.01||w>_-wi+.01||(!h||Math.abs(w)<Math.abs(h.x))&&(h={side:c,x:w,dz:x-9})}),h&&l.push(h)}return{lobby:s,shops:l}}bt.forEach((a,t)=>Object.assign(a,nm(a,we&&we[t])));var To=(a,t,e,n=0)=>Math.abs(a-e.x)<e.hx+n&&Math.abs(t-e.z)<e.hz+n,im=()=>Xt&&Xt.rampSpot?Xt.rampSpot():null;function Ao(a,t){if(Xt)return im();let e=t==="S"||t==="E"?1:-1;return t==="S"||t==="N"?{x:t==="S"?[-39.2,6.6,39.2][a]:[-23,8,23][a],z:44.6*e,dx:0,dz:-e,len:t==="S"?13:11}:{x:68.6*e,z:[-12,0,12][a],dx:-e,dz:0,len:11}}var hn=6,yh=2.9;function Fl(a){let t=wt.x+a*wt.lane,e=wt.z+a*wt.lane,n=7,i=[],s=(r,o,l)=>{for(let c=0;c<=10;c++){let h=l-c/10*(Math.PI/2);i.push([r+Math.cos(h)*n,o+Math.sin(h)*n])}};return s(t-n,e-n,Math.PI/2),s(t-n,-e+n,0),s(-t+n,-e+n,-Math.PI/2),s(-t+n,e-n,-Math.PI),a<0&&i.reverse(),new Ul(i,!0)}var Ul=class{constructor(t,e){this.p=e?t.concat([t[0]]):t,this.closed=e,this.s=[0];for(let n=1;n<this.p.length;n++)this.s.push(this.s[n-1]+Math.hypot(this.p[n][0]-this.p[n-1][0],this.p[n][1]-this.p[n-1][1]));this.length=this.s[this.s.length-1]}at(t,e={}){let n=this.length;t=this.closed?(t%n+n)%n:Math.max(0,Math.min(n,t));let i=0,s=this.s.length-1;for(;s-i>1;){let c=i+s>>1;this.s[c]<=t?i=c:s=c}let r=(t-this.s[i])/(this.s[s]-this.s[i]||1),o=this.p[i],l=this.p[s];return e.x=o[0]+(l[0]-o[0])*r,e.z=o[1]+(l[1]-o[1])*r,e}near(t,e){let n=0,i=1e9,s={};for(let r=0;r<this.length;r+=.25){this.at(r,s);let o=Math.hypot(s.x-t,s.z-e);o<i&&(i=o,n=r)}return n}};var vh={box:new Fe,cyl:new Zn(.5,.5,1,14),ball:new nn(.5,14,10)};function Bl(a){let t=new jt;for(let i of["position","normal","uv"]){let s=a.getAttribute(i);s&&t.setAttribute(i,new $t(s.array,s.itemSize,s.normalized))}a.index&&t.setIndex(new $t(a.index.array,1));let e=a.getAttribute("normal"),n=new Float32Array(e.count*3);for(let i=0;i<e.count;i++){let s=.8+.2*e.getY(i)+.07*e.getZ(i)+.04*e.getX(i);n.fill(Math.min(1,e.getY(i)<-.5?.74:s),i*3,i*3+3)}return t.setAttribute("color",new $t(n,3)),t}var sm=null,te=class{constructor(){this.parts={},this.o=new Ot,this.base=new ft}at(t=0,e=0,n=0,i=0){let s=new Ot;return s.position.set(t,e,n),s.rotation.y=i,s.updateMatrix(),this.base=s.matrix.clone(),this}put(t,e,n,i,s,r,o,l,c,h=0,u=0,f=0){var m,_;let d=this.o;return d.position.set(i,s,r),d.rotation.set(u,h,f,"YXZ"),d.scale.set(o,l,c),d.updateMatrix(),((m=this.parts)[_=t+"|"+e]||(m[_]=[])).push([this.base.clone().multiply(d.matrix),n]),this}box(t,...e){return this.put("box","solid",t,...e)}cyl(t,...e){return this.put("cyl","solid",t,...e)}ball(t,...e){return this.put("ball","solid",t,...e)}lit(t,...e){return this.put("box","lit",t,...e)}light(t,e,...n){return this.put(t,"light",e,...n)}build(t=!0){let e=new yt,n=new pt;for(let[i,s]of Object.entries(this.parts)){let[r,o]=i.split("|"),l=o==="lit"?new Ce(sm||(sm=Bl(vh.box)),new Dt({vertexColors:!0}),s.length):new Ce(vh[r],o==="light"?new Dt:new is,s.length);s.forEach(([c,h],u)=>{l.setMatrixAt(u,c),l.setColorAt(u,n.set(h))}),l.castShadow=t&&o==="solid",l.receiveShadow=o==="solid",l.userData.kind=o,e.add(l)}return this.parts={},e}};function ye(a,t,e){let n=document.createElement("canvas");n.width=a,n.height=t,e(n.getContext("2d"),a,t);let i=new xi(n);return i.colorSpace=Wt,i.anisotropy=8,i}function ke(a,t,e,n={}){let i=new Ut(new oe(a,t),new(n.basic?Dt:is)({map:e,transparent:!!n.transparent}));return i.receiveShadow=!n.basic,i}var Mh=8.2,rm=2.6,kl=5.2,Eo=class{constructor(){this.t=0}update(t){this.t=(this.t+t)%29}get cars(){return this.t<16?this.t>14?"yellow":"green":"red"}get walk(){return this.t>18&&this.t<24}},Ro=class{constructor(t){Object.assign(this,t),this.cars=[],this.loops={1:Fl(1),[-1]:Fl(-1)},this.zebras={};for(let e of[1,-1])this.zebras[e]=[this.loops[e].near(0,wt.z+e*wt.lane),this.loops[e].near(0,-wt.z-e*wt.lane)];this.spots=t.ramps.map(e=>{let n=Ao(e.i,e.side);return Object.assign(n,{s:this.loops[-1].near(n.x,n.z),busy:null})}),this.tmp={},this.tmp2={},this.stopS=this.loops[-1].near(qt.x-2,wt.z-wt.lane)}add(t,e,n,i,s,r){this.cars.push({obj:t,wheels:e,length:n,loop:i,s,v:Mh*.6,vmax:Mh*(.85+Math.random()*.25),roll:0,glow:r,brake:0,yaw:null,visits:0,plan:null,off:0})}onZebra(t){return this.cars.some(e=>e.obj.visible&&Math.abs(e.obj.position.z*t-wt.z)<6&&Math.abs(e.obj.position.x)<2.6+e.length/2+(e.v>.4?1.2:0)&&(e.v>.4||Math.abs(e.obj.position.x)<2.4+e.length/2))}atStop(){return this.cars.find(t=>t.transit&&t.stand>.8)||null}gap(t,e){let n=this.loops[t.loop].length;return((e-t.s)%n+n)%n}update(t,e){for(let n of this.cars){let i=60;if(n.plan){this.onRamp(n,t);continue}for(let o of this.cars)o!==n&&o.loop===n.loop&&!(o.plan&&o.plan.deep)&&(i=Math.min(i,this.gap(n,o.s)-(n.length+o.length)/2-2.2));if(this.zebras[n.loop].forEach((o,l)=>{let c=this.gap(n,o)-n.length/2-4.2;(this.lights.cars!=="green"||e(l?-1:1))&&c>-.6&&c<45&&(c>n.v*n.v/(2*kl)-1||e(l?-1:1))?i=Math.min(i,c):c<=-.6&&c>-3.4&&e(l?-1:1)&&(i=0)}),n.loop===-1&&n.wish!=null){let o=this.spots[n.wish],l=this.gap(n,o.s)-5.5;if(o.busy)n.wish=null;else if(l<.35&&l>-1){o.busy=n,n.plan={q:o,t:0,dir:1},n.wish=null;continue}else l<30&&(i=Math.min(i,l+3.2))}if(n.transit&&n.loop===-1){let o=this.gap(n,this.stopS),l=this.loops[-1].length;n.stand>0?(n.stand-=t,i=0,n.stand<=0&&(n.stand=0,n.served=!0)):!n.served&&o<34?(i=Math.min(i,Math.max(0,o)),(o<.5||o>l-1)&&(n.stand=n.length>8?9:6.5)):n.served&&o>60&&o<l-60&&(n.served=!1);let c=o<24&&!n.served?1-Math.max(0,o-4)/20:n.served&&o>l-16?1-(l-o)/16:n.stand>0?1:0;n.side=1.35*c*c*(3-2*c)}let s=Math.min(n.vmax,Math.sqrt(Math.max(0,2*kl*.55*Math.max(0,i)))),r=Math.max(-kl*1.5,Math.min(rm,(s-n.v)/.25));n.v=Math.max(0,n.v+r*t),n.brake=r<-.5||n.v<.2?1:0,n.s+=n.v*t,this.place(n,t)}if((this.next=(this.next||6)-t)<0&&this.spots.length){this.next=9+Math.random()*8;let n=Math.floor(Math.random()*this.spots.length),i=this.spots[n];if(!i.busy&&!this.cars.some(s=>s.wish===n)){let s=this.cars.filter(r=>r.loop===-1&&!r.transit&&!r.plan&&r.wish==null&&this.gap(r,i.s)>35).sort((r,o)=>this.gap(r,i.s)-this.gap(o,i.s))[0];s&&(s.wish=n)}}}onRamp(t,e){let n=t.plan,i=n.q,s=this.loops[-1],r=7.5+i.len+7;if(n.dir===0){n.wait-=e,n.deep=!0,n.wait<0&&(n.dir=-1,n.t=r,n.go=!1,t.obj.visible=!0);return}let o=n.t<8?3.4:3.9;if(t.v+=(o-t.v)*Math.min(1,e*3),n.t+=n.dir*t.v*e,t.brake=n.dir>0?1:0,n.dir<0&&!n.go&&n.t<10.5){let d=i.s+5.5;if(this.cars.some(m=>m!==t&&m.loop===-1&&(!m.plan||!m.plan.deep)&&(this.gap(m,d)<30||this.gap({loop:-1,s:d},m.s)<9+m.length))){n.t-=n.dir*t.v*e,t.v=0,t.brake=1,n.deep=!0,this.look(t);return}n.go=!0}if(n.deep=n.dir>0?n.t>12:!n.go,n.go&&n.dir<0&&(t.s=i.s+5.5-Math.min(8,n.t)),n.dir>0&&n.t>=r){n.dir=0,n.wait=7+Math.random()*10,t.obj.visible=!1,t.visits++;return}if(n.dir<0&&n.t<=0){i.busy=null,t.plan=null,t.loop=-1,t.s=s.near(this.tmp.x??i.x,this.tmp.z??i.z),t.s=i.s+5.5;return}let l=d=>this.rampPos(i,d,n.dir),c=l(n.t+1.3),h=l(n.t-1.3),u=l(n.t);t.obj.position.set(u.x,u.y,u.z);let f=n.dir;this.aim(t,(c.x-h.x)*f,(c.y-h.y)*f,(c.z-h.z)*f,e,!0),t.roll+=t.v*e/.34,this.look(t)}rampPos(t,e,n){let i=this.loops[-1],s=1.45*n,r=-t.dz,o=t.dx,l={x:t.x+r*s,z:t.z+o*s};if(e<7.5){let u=i.at(t.s-5.5*n),f=Math.max(0,e/7.5),d=i.at(t.s-5.5*n+3.6*n),m=t.dz?{x:l.x,z:d.z}:{x:d.x,z:l.z},_=1-f;return{x:_*_*u.x+2*_*f*m.x+f*f*l.x,z:_*_*u.z+2*_*f*m.z+f*f*l.z,y:0}}let c=e-7.5,h=-yh*Math.min(1,Math.max(0,c/t.len));return{x:l.x+t.dx*c,z:l.z+t.dz*c,y:h}}place(t,e){let n=t.length>8?2.9:1.35,i=this.loops[t.loop],s=i.at(t.s+n,this.tmp),r=s.x,o=s.z,l=i.at(t.s-n,this.tmp2),c=r-l.x,h=o-l.z,u=Math.hypot(c,h)||1,f=t.side||0,d=t.v>.2?Math.max(-.09,Math.min(.09,(f-(t.was||0))/Math.max(e,.001)/Math.max(1,t.v))):0;t.was=f,t.lean=(t.lean||0)+(d-(t.lean||0))*Math.min(1,e*5),t.obj.position.set((r+l.x)/2-h/u*f,0,(o+l.z)/2+c/u*f),this.aim(t,c-h*t.lean,0,h+c*t.lean,e),t.roll+=t.v*e/.34,this.look(t)}aim(t,e,n,i,s){let r=Math.atan2(e,i),o=0;if(t.yaw!=null){let l=r-t.yaw;l=Math.atan2(Math.sin(l),Math.cos(l)),o=t.v>1?Math.max(-.5,Math.min(.5,l/Math.max(s,.001)/t.v*2.7)):0}t.steer=(t.steer||0)+(o-(t.steer||0))*.2,t.yaw=r,t.obj.rotation.set(-Math.atan2(n,Math.hypot(e,i)),r,0,"YXZ")}look(t){for(let e of t.wheels)e.node.rotation.set(t.roll%6.28318,e.front?t.steer:0,0,"YXZ")}};var bh=([a,t])=>!So(a,t,.8)&&(!we||Math.abs(t)>Nt.z-6);function Sh(){let a=new yt,{hx:t,hz:e}=gt;a.position.set(gt.x,0,gt.z),a.name="football";let n=ye(1024,656,(l,c,h)=>{for(let d=0;d<12;d++)l.fillStyle=d%2?"#3f8a47":"#4a9a50",l.fillRect(d*c/12,0,c/12+1,h);for(let d=0;d<9e3;d++)l.fillStyle=`rgba(${20+Math.random()*60},${70+Math.random()*80},30,.10)`,l.fillRect(Math.random()*c,Math.random()*h,2,3);let u=c/(t*2),f=.7*u;l.strokeStyle="#f4f7ee",l.lineWidth=.1*u,l.strokeRect(f,f,c-2*f,h-2*f),l.beginPath(),l.moveTo(c/2,f),l.lineTo(c/2,h-f),l.stroke(),l.beginPath(),l.arc(c/2,h/2,2*u,0,7),l.stroke(),l.fillStyle="#f4f7ee",l.beginPath(),l.arc(c/2,h/2,.14*u,0,7),l.fill();for(let d of[0,1]){let m=d?c-f:f;l.beginPath(),l.arc(m,h/2,3.6*u,d?Math.PI/2:-Math.PI/2,d?Math.PI*1.5:Math.PI/2),l.stroke()}}),i=ke(t*2,e*2,n);i.rotation.x=-Math.PI/2,i.position.y=.11,a.add(i);let s=new te,r=[];s.box(13225416,0,.05,0,t*2+.5,.1,e*2+.5);for(let l of[-1,1]){let c=l*(t-.7),h=l*1;for(let u of[-1.5,1.5])s.cyl(16250866,c,1.1,u,.1,2,.1),s.cyl(14344152,c+h*.5,1.15,u,.05,2.2,.05,0,0,l*.43);s.cyl(16250866,c,2.1,0,.1,3.1,.1,0,Math.PI/2);for(let u=0;u<=15;u++){let f=-1.5+u*.2;r.push(c,2.1,f,c+h,.1,f)}for(let u=1;u<=10;u++){let f=u/10;r.push(c+h*f,2.1-2*f,-1.5,c+h*f,2.1-2*f,1.5);for(let d of[-1.5,1.5])r.push(c,2.1-2*f,d,c+h*f,2.1-2*f,d)}}for(let l=-6;l<=6;l++)for(let c of[-1,1])(c<0||Math.abs(l)>1)&&s.cyl(5003861,l*t/6,.85,c*(e+.2),.06,1.7,.06);for(let l of[.5,1.1,1.68]){s.box(5003861,0,l,-e-.2,t*2,.04,.04);for(let c of[-1,1])s.box(5003861,c*(t*.6),l,e+.2,t*.8,.04,.04),s.box(5003861,c*t,l,0,.04,.04,e*2+.4)}a.add(s.build());let o=new jt;return o.setAttribute("position",new Lt(r,3)),a.add(new gi(o,new Yn({color:15922672,transparent:!0,opacity:.55}))),a}function wh(){let a=new yt;a.position.set(Rt.x,0,Rt.z),a.name="playground";let t=ye(1024,682,(c,h,u)=>{c.fillStyle="#c96f4a",c.fillRect(0,0,h,u);let f=(d,m,_,x)=>{c.fillStyle=x,c.beginPath(),c.ellipse(d*h,m*u,_*h,_*h*.72,.4,0,7),c.fill()};f(.22,.3,.2,"#3f8f93"),f(.75,.68,.24,"#e0a84e"),f(.55,.2,.11,"#58a067");for(let d=0;d<26e3;d++)c.fillStyle=Math.random()<.5?"rgba(0,0,0,.09)":"rgba(255,255,255,.09)",c.fillRect(Math.random()*h,Math.random()*u,2,2)}),e=ke(Rt.hx*2,Rt.hz*2,t);e.rotation.x=-Math.PI/2,e.position.y=.12,a.add(e);let n=new te,i=10134949,s=12157261,r=13783100,o=3116947,l=15184447;n.box(13225416,0,.05,0,Rt.hx*2+.4,.12,Rt.hz*2+.4),n.at(-6.5,.1,-2.5);for(let c of[-.8,.8])for(let h of[-.8,.8])n.cyl(s,c,1.6,h,.13,3.2,.13);n.box(s,0,1.45,0,1.7,.1,1.7);for(let c of[-.8,.8])n.box(o,0,1.85,c,1.6,.7,.06);n.box(o,-.8,1.85,0,.06,.7,1.6),n.box(r,.42,3.45,0,1.25,.07,2,0,0,-.62),n.box(r,-.42,3.45,0,1.25,.07,2,0,0,.62),n.box(l,2.25,.8,0,3.15,.06,.74,0,0,-.46);for(let c of[-.38,.38])n.box(l,2.25,.92,c,3.15,.28,.05,0,0,-.46);n.box(l,3.85,.13,0,.6,.06,.74);for(let c=0;c<6;c++)n.cyl(i,-1.1-0*c,.25+c*.23,0,.045,.8,.045,0,Math.PI/2);for(let c of[-.4,.4])n.cyl(i,-1.1,.8,c,.06,1.6,.06);n.at(5.5,.1,-4.2);for(let c of[-2.3,2.3])for(let h of[-.8,.8])n.cyl(o,c,1.2,h*.55,.09,2.55,.09,0,-h*.36);n.cyl(o,0,2.4,0,.1,4.7,.1,0,0,Math.PI/2),n.at(5.2,.1,3.4),n.box(15125912,0,.1,0,3.6,.12,3);for(let c of[-1,1])n.box(s,0,.17,c*1.6,4,.3,.22),n.box(s,c*1.9,.17,0,.22,.3,3);n.cyl(r,.7,.28,.3,.22,.26,.22).cyl(o,-.6,.26,-.5,.2,.22,.2).ball(15125912,-.2,.15,.6,1.1,.5,.9),n.at(-1.2,.1,4),n.cyl(i,0,.25,0,.2,.5,.2),n.box(l,0,.52,0,3.4,.09,.3,.25,0,.1);for(let c of[.4,2])n.at(c,.1,-.6),n.cyl(i,0,.22,0,.2,.42,.2).ball(c>1?r:o,0,.6,0,.4,.42,.95).ball(c>1?r:o,0,.9,.42,.28,.3,.34);for(let c of[-8.5,-4.5,1.5])Vl(n.at(c,.1,7.1),Math.PI);return n.at(),a.add(n.build()),a}function Vl(a,t=0){let e=Math.cos(t),n=Math.sin(t),i=(r,o)=>[r*e+o*n,-r*n+o*e],s=(r,o,l,c,h,u,f,d=0)=>{let[m,_]=i(o,c);a.box(r,m,l,_,h,u,f,t,d)};for(let r of[-.18,0,.18])s(11104575,0,.45,r,1.8,.05,.14);for(let r of[.66,.84])s(11104575,0,r,-.28,1.8,.14,.04,-.18);for(let r of[-.75,.75])s(3095098,r,.22,0,.06,.44,.48),s(3095098,r,.68,-.26,.06,.55,.05,-.18)}function Th(a,t){let e=new yt,n=new te,i=2897976,s=14276300;e.name="street";let r=u=>a.filter(f=>u.x?f.dx&&Math.sign(f.x)===u.x:f.dz&&Math.sign(f.z)===u.z).map(f=>[u.x?f.z:f.x,hn/2+.6]),o=(u,f,d,m)=>{let _=d.map(([y,w])=>[y-w,y+w]).sort((y,w)=>y[0]-w[0]),x=u;for(let[y,w]of _.concat([[f,f]]))y>x&&m((x+y)/2,y-x),x=Math.max(x,w)};for(let u of[-1,1])o(-Nt.x,Nt.x,r({z:u}).concat([[0,2.7]]),(f,d)=>n.box(s,f,.05,u*(Nt.z+.02),d,.22,.28)),o(-Nt.z,Nt.z,r({x:u}),(f,d)=>n.box(s,u*(Nt.x+.02),.05,f,.28,.22,d)),o(-Nt.x,Nt.x,[[0,2.7]],(f,d)=>n.box(s,f,.02,u*(wt.z+6.05),d,.2,.28));let l=[];for(let u of[-1,1])for(let f of[-1,1])for(let d of[0,1]){let m=f*3.1,_=u*(d?wt.z+6.6:Nt.z-.5),x=f>0?Math.PI/2:-Math.PI/2;n.cyl(i,m,1.6,_,.11,3.2,.11),n.box(i,m,3.1,_,.3,.95,.28);let y=d?-1:1;n.box(i,m,2.25,_+u*y*.02,.28,.5,.2),l.push({x:m,z:_,car:f,s:u,walk:u*y})}let c=Nt.z-2.4;for(let[u,f]of[[-22,c],[12,c],[-12,c],[53,c],[-56,c],[15.2,8],[-15.2,8],[-27.5,-20],[27.5,-20]].filter(bh))n.cyl(4084560,u,.5,f,.46,.8,.46).cyl(i,u,.93,f,.5,.07,.5);for(let[u,f,d]of[[-18,c+.3,Math.PI],[18,c+.3,Math.PI],[-52,c+.3,Math.PI],[-20.5,-20,Math.PI/2],[20.5,-20,-Math.PI/2]].filter(bh))n.at(u,.06,f),Vl(n,d);n.at(),n.at(qt.x,.06,qt.z);for(let u of[-2,2])n.box(i,u,1.25,-.55,.09,2.5,.09).box(i,u,1.25,.6,.09,2.5,.09);n.box(2572607,0,2.55,.05,4.6,.12,1.8),n.box(10470086,0,1.35,-.58,4,1.8,.03),Vl(n,0),n.cyl(i,3.4,1.4,.9,.07,2.8,.07).box(2060210,3.4,2.6,.9,.62,.62,.05).box(16777215,3.4,2.62,.93,.4,.26,.02),n.at();let h=u=>r(u).map(([f])=>[f,hn/2+.27]);for(let u of[-1,1])o(-(Nt.x-.2),Nt.x-.2,h({z:u}),(f,d)=>n.box(13090734,f,.035,u*(Nt.z-2.2),d,.06,4.1)),o(-(Nt.z-4.3),Nt.z-4.3,h({x:u}),(f,d)=>n.box(13090734,u*(Nt.x-2.1),.03,f,4,.06,d));return e.add(n.build()),{group:e,lamps:l}}function Ah(){return ye(128,128,a=>{let t=a.createRadialGradient(64,64,0,64,64,64);t.addColorStop(0,"rgba(255,214,150,.9)"),t.addColorStop(.4,"rgba(255,196,120,.35)"),t.addColorStop(1,"rgba(255,180,90,0)"),a.fillStyle=t,a.fillRect(0,0,128,128)})}var fe=2*Math.ceil(wt.x+10),lr=2*Math.ceil(wt.z+14),Hl=-fe/2,Gl=-lr/2,Co=class{constructor(t){this.c=new Float32Array(fe*lr).fill(1);let e=this.c;for(let n=0;n<lr;n++)for(let i=0;i<fe;i++){let s=Hl+i+.5,r=Gl+n+.5,o=Math.abs(s),l=Math.abs(r),c=1,h=o<Nt.x-.4&&l<Nt.z-.4,u=l>wt.z+6.6&&l<wt.z+12&&o<Nt.x;!h&&!u&&(c=o<3&&l<wt.z+7?1.2:0),c&&t.lawns.some(f=>To(s,r,f,.2))&&(c=9),(we?wo(s,r,ar+.35):bt.some(f=>o>=0&&Math.abs(s-f.x)<Ol.x+.7&&Math.abs(r-f.z)<Ol.z+.6))&&(c=0),cn&&Math.hypot(s-cn.x,r-cn.z)<cn.r+.7&&(c=0),t.field&&gt&&To(s,r,gt,.8)&&(c=0),t.play&&Rt&&To(s,r,Rt,.6)&&(c=c&&5),Math.abs(s-qt.x)<2.4&&Math.abs(r-qt.z)<.9&&(c=0);for(let f of t.ramps){let d=(s-f.x)*f.dx+(r-f.z)*f.dz,m=Math.abs((s-f.x)*f.dz+(r-f.z)*f.dx);d>-1&&d<f.len+1&&m<hn/2+.8&&(c=0)}t.solid.some(f=>Math.hypot(s-f.x,r-f.z)<f.r+.45)&&(c=0),e[n*fe+i]=c}}cell(t,e){let n=Math.floor(t-Hl),i=Math.floor(e-Gl);return n<0||i<0||n>=fe||i>=lr?-1:i*fe+n}cost(t,e){let n=this.cell(t,e);return n<0?0:this.c[n]}free(t,e){if(this.cost(t,e))return[t,e];for(let n=1;n<14;n++)for(let i=0;i<16;i++){let s=t+Math.cos(i*Math.PI/8)*n,r=e+Math.sin(i*Math.PI/8)*n,o=this.cost(s,r);if(o&&o<4)return[s,r]}return null}clear(t,e,n,i,s){let r=Math.hypot(n-t,i-e),o=Math.ceil(r/.4);for(let l=0;l<=o;l++){let c=this.cost(t+(n-t)*l/o,e+(i-e)*l/o);if(!c||c>s)return!1}return!0}path(t,e,n,i){let s=this.free(t,e),r=this.free(n,i);if(!s||!r)return null;let o=this.cell(...s),l=this.cell(...r),c=new Map([[o,0]]),h=new Map,u=[[0,o]],f=l%fe,d=l/fe|0,m=A=>{u.push(A);let E=u.length-1;for(;E;){let S=E-1>>1;if(u[S][0]<=u[E][0])break;[u[S],u[E]]=[u[E],u[S]],E=S}},_=()=>{let A=u[0],E=u.pop();if(u.length){u[0]=E;let S=0;for(;;){let I=2*S+1;if(I>=u.length||(I+1<u.length&&u[I+1][0]<u[I][0]&&I++,u[S][0]<=u[I][0]))break;[u[I],u[S]]=[u[S],u[I]],S=I}}return A},x=new Set;for(;u.length;){let A=_()[1];if(A===l)break;if(x.has(A))continue;x.add(A);let E=A%fe,S=A/fe|0;for(let I=-1;I<=1;I++)for(let P=-1;P<=1;P++){if(!P&&!I)continue;let z=E+P,V=S+I;if(z<0||V<0||z>=fe||V>=lr)continue;let j=V*fe+z;if(!this.c[j]||P&&I&&(!this.c[S*fe+z]||!this.c[V*fe+E]))continue;let Y=c.get(A)+Math.hypot(P,I)*this.c[j];Y<(c.get(j)??1e9)&&(c.set(j,Y),h.set(j,A),m([Y+Math.hypot(z-f,V-d),j]))}}if(!c.has(l))return null;let y=[];for(let A=l;A!=null;A=h.get(A))y.push([Hl+A%fe+.5,Gl+(A/fe|0)+.5]);y.reverse(),y[0]=s,y[y.length-1]=r;let w=[y[0]],R=0;for(;R<y.length-1;){let A=Math.min(y.length-1,R+40);for(;A>R+1&&!this.clear(...y[R],...y[A],Math.max(1.3,this.cost(...y[R])));)A--;w.push(y[A]),R=A}return w}};function Eh(a){let t=new Map,e=new Map,n=a.clone();return Rh(a,n,function(i,s){t.set(s,i),e.set(i,s)}),n.traverse(function(i){if(!i.isSkinnedMesh)return;let s=i,r=t.get(i),o=r.skeleton.bones;s.skeleton=r.skeleton.clone(),s.bindMatrix.copy(r.bindMatrix),s.skeleton.bones=o.map(function(l){return e.get(l)}),s.bind(s.skeleton,s.bindMatrix)}),n}function Rh(a,t,e){e(a,t);for(let n=0;n<a.children.length;n++)Rh(a.children[n],t.children[n],e)}var Ft=Math.random,Wl=a=>a[Math.floor(Ft()*a.length)],Io=class{constructor(t,e){this.obj=new yt,this.fig=Eh(t.scene),this.obj.add(this.fig),this.info=e,this.child=!!e.child,this.mixer=new nr(this.fig),this.act={};for(let n of t.animations)this.act[n.name]=this.mixer.clipAction(n);this.x=0,this.z=0,this.y=0,this.yaw=0,this.v=0,this.cur=null,this.acc=0,this.far=0,e.tint&&this.fig.traverse(n=>{n.isSkinnedMesh&&(n.material=e.tint(n.material))}),this.fig.traverse(n=>{n.isSkinnedMesh&&(n.frustumCulled=!0,n.castShadow=!1,n.receiveShadow=!1)})}play(t,e=.28,n){let i=this.act[t]||this.act.Idle_Loop;return!i||i===this.cur||(i.reset(),i.enabled=!0,i.setEffectiveWeight(1),i.setLoop(n?xo:_o,1/0),i.clampWhenFinished=!!n,n||(i.time=Ft()*i.getClip().duration),i.play(),this.cur&&this.cur.crossFadeTo(i,e,!1),this.cur=i,this.name=t),i}gait(t,e){let n=this.info.speed;if(t<.12){this.play("Idle_Loop"),this.cur&&this.cur.setEffectiveTimeScale(1);return}let i=t>n.walk*2||this.name==="Jog_Fwd_Loop"&&t>n.walk*1.7,s=e?"Pram":i?"Jog_Fwd_Loop":"Walk_Loop",r=this.play(s);r&&r.setEffectiveTimeScale((i&&!e?.25:0)+(i&&!e?.75:1)*t/(i&&!e?n.run:n.walk))}turn(t,e,n=7){let i=t-this.yaw;i=Math.atan2(Math.sin(i),Math.cos(i)),this.yaw+=i*Math.min(1,e*n)}draw(t,e){this.obj.position.set(this.x,this.y,this.z),this.obj.rotation.y=this.yaw;let n=Math.hypot(e.x-this.x,e.y-this.y,e.z-this.z);this.acc+=t,this.far=n;let i=n<35?0:n<90?.033:n<170?.066:.13;this.acc>=i&&(this.mixer.update(this.acc),this.acc=0)}},Po=class{constructor(t){Object.assign(this,t),this.list=[],this.places=this.makePlaces()}makePlaces(){let t=(r,o,l,c,h,u)=>{let[f,d]=De(r,o,l);return{x:f,z:d,b:r,lx:o,lz:l,lin:c,w:h,kind:u}},e=[];for(let r of bt)if(e.push(t(r,0,14.3,-2.1,3,"door")),this.shops)for(let o of r.shops)e.push(t(r,o.x,12.9+o.dz,7.1+o.dz,1.8,"shop"));let n=Nt.x-3,i=wt.z+9,s=Nt.x-2.5;e.push({x:qt.x-3.4,z:qt.z+.2,w:9,kind:"stop"},{x:n,z:i,w:1.2},{x:-n,z:i,w:1.2},{x:n,z:-i,w:1},{x:-n,z:-i,w:1},{x:s,z:0,w:1},{x:-s,z:4,w:1});for(let r of[{x:0,z:32,w:1.5,kind:"stand"},{x:11,z:24,w:1,kind:"stand"},{x:-11,z:18,w:1,kind:"stand"},{x:22,z:12,w:1},{x:-22,z:12,w:1}])So(r.x,r.z,1)||e.push(r);return e}add(t,e={}){t.o=e,t.vmax=t.info.speed.walk*(e.push?1.1:1.2+Ft()*.3);let n=Wl(this.places),i=this.next(n);if(t.at=n,t.x=n.x,t.z=n.z,this.route(t,i),t.path){let s=Math.floor(Ft()*(t.path.length-1)),[r,o]=t.path[s],[l,c]=t.path[s+1],h=Ft(),u=r+(l-r)*h,f=o+(c-o)*h;(Math.abs(f)<wt.z-6||Math.abs(f)>wt.z+6)&&(t.x=u,t.z=f,t.k=s+1),t.yaw=Math.atan2(l-r,c-o)}return this.list.push(t),t}next(t){let e=this.places.filter(i=>i!==t&&(!t||Math.hypot(i.x-t.x,i.z-t.z)>12)),n=e.reduce((i,s)=>i+s.w,0)*Ft();for(let i of e)if((n-=i.w)<=0)return i;return e[0]}route(t,e){let n=e.kind==="door"||e.kind==="shop"?0:1.6;t.to=e,t.path=this.nav.path(t.x,t.z,e.x+(Ft()-.5)*n,e.z+(Ft()-.5)*n),t.k=1,t.wait=0,t.stuck=0}onZebra(t){return this.list.some(e=>Math.abs(e.x)<3.6&&Math.abs(e.z*t-wt.z)<5.9&&!e.hidden)}update(t){let e=this.list,n=this.visitor();this.alight=Math.max(0,(this.alight||0)-t);for(let i of e){if(i.riding){let x=this.bus();i.wait-=t,i.wait<0&&x&&!this.alight&&(this.alight=.9,i.riding=i.hidden=!1,i.obj.visible=!0,i.x=x.x,i.z=x.z,i.out={x:i.x+.4-Ft(),z:qt.z+.6},i.phase="off");continue}if(i.hidden){i.wait-=t,i.wait<0&&(i.hidden=!1,i.obj.visible=!0,i.phase="out",[i.x,i.z]=De(i.at.b,i.at.lx-.36,i.at.lin));continue}if(i.phase==="shop"){i.wait-=t,i.v*=.8,i.gait(i.v,i.o.push),i.turn(Math.PI+(i.at.b?i.at.b.rot:0),t,3),i.wait<0&&(i.phase="out");continue}if(i.phase==="out"||i.phase==="in"){let x=i.phase==="out"?i.at:i.to,y=x.b,w=W=>ue(y,W.x,W.z),[R,A]=w(i),E=i.phase==="out"?x.lz:x.lin,S=E-A,I=Math.sign(S),P=x.lx+(i.phase==="out"?-.36:.36),z=this.rooms.doors.some(W=>W.pass||W.frame!==y?!1:Math.abs(W.lx-R)<1.2&&(W.lz-A)*I>0&&(W.lz-A)*I<.6),V=W=>{if(!W)return!1;let[U,B]=w(W);return Math.abs(U-R)<.6&&(B-A)*I>0&&(B-A)*I<1};if(z||V(n)||e.some(W=>W!==i&&!W.hidden&&W.phase===i.phase&&V(W))){i.v*=Math.exp(-t*9),i.gait(i.v,i.o.push),i.y=this.rooms.y(i.x,i.z);continue}i.v=Math.min(i.vmax,i.v+t*2);let j=R+Math.max(-.6*t,Math.min(.6*t,P-R)),Y=A+I*Math.min(Math.abs(S),i.v*t);[i.x,i.z]=De(y,j,Y),i.y=this.rooms.y(i.x,i.z),i.turn((I>0?0:Math.PI)+y.rot,t,9),i.gait(i.v,i.o.push),Math.abs(S)<.05&&(i.phase==="out"?(i.phase=null,this.route(i,this.next(i.at))):i.to.kind==="shop"?(i.at=i.to,i.phase="shop",i.wait=4+Ft()*9):(i.phase=null,i.at=i.to,i.hidden=!0,i.obj.visible=!1,i.wait=4+Ft()*14));continue}if(i.phase==="on"||i.phase==="off"){let x=i.out.x-i.x,y=i.out.z-i.z,w=Math.hypot(x,y);i.v=Math.min(i.vmax,i.v+t*2),i.x+=x/(w||1)*Math.min(w,i.v*t),i.z+=y/(w||1)*Math.min(w,i.v*t),i.turn(Math.atan2(x,y),t,9),i.gait(i.v,i.o.push),i.phase==="on"&&!this.bus()?(i.phase=null,i.z=Math.min(i.z,qt.z+1.2),i.wait=2):w<.12&&(i.phase==="on"?(i.phase=null,i.hidden=i.riding=!0,i.obj.visible=!1,i.wait=20+Ft()*40):(i.phase=null,i.at=this.places.find(R=>R.kind==="stop"),this.route(i,this.next(i.at))));continue}if(i.waits>0){let x=this.bus();i.waits-=t,i.v*=.8,i.gait(i.v),i.turn(0,t,3),x&&x.left>2.6&&!i.o.push?(i.waits=0,i.phase="on",i.out={x:x.x,z:x.z}):i.waits<=0&&this.route(i,this.next(i.at));continue}if(i.wait>0){i.wait-=t,i.v*=.8,i.gait(i.v,i.o.push),i.wait<=0&&this.route(i,this.next(i.at));continue}if(!i.path){i.wait=1+Ft()*2;continue}let s=i.path[i.k];if(!s){i.at=i.to,i.to.kind==="door"||i.to.kind==="shop"?i.phase="in":i.to.kind==="stop"?i.waits=70+Ft()*50:i.wait=i.to.kind==="stand"?4+Ft()*9:.1;continue}let r=s[0]-i.x,o=s[1]-i.z,l=Math.hypot(r,o);if(l<.45){i.k++;continue}r/=l,o/=l;let c=i.vmax;if(Math.abs(i.x)<4)for(let x of[1,-1]){let y=i.z*x-wt.z,w=o*x,R=this.lights.walk&&!this.busy(x);Math.abs(o)>.4&&(w>0&&y>-7.6&&y<-6.1||w<0&&y<7.6&&y>6.1)&&!(R&&this.lights.t<22)&&(c=0),Math.abs(y)<6.1&&(c=i.vmax*1.15)}let h=r,u=o,f=(x,y)=>{let w=i.x-x.x,R=i.z-x.z,A=Math.hypot(w,R);if(A>y||A<.001)return;let E=-(w*r+R*o)/A,S=((y-A)/y)**1.5;if(E>.2){let I=w*o-R*r>=0?1:-1;h+=o*I*S*1.5,u-=r*I*S*1.5,A<.75&&(c=Math.min(c,i.vmax*.35))}h+=w/A*S*.5,u+=R/A*S*.5};for(let x of e)x!==i&&!x.hidden&&f(x,i.o.push||x.o.push?2.1:1.5);n&&f(n,1.7),i.v+=(c-i.v)*Math.min(1,t*4);let d=Math.hypot(h,u)||1,m=h/d*i.v*t,_=u/d*i.v*t;this.nav.cost(i.x+m,i.z+_)||!this.nav.cost(i.x,i.z)?(i.x+=m,i.z+=_):this.nav.cost(i.x+r*i.v*t,i.z+o*i.v*t)?(i.x+=r*i.v*t,i.z+=o*i.v*t):(i.stuck+=t)>1.5&&this.route(i,i.to),i.v>.1&&i.turn(Math.atan2(h,u),t,5),i.gait(i.v,i.o.push)}}},Lo=class{constructor(t,e){this.ball={m:e,x:0,z:0,y:.11,vx:0,vz:0,vy:0},this.p=t,this.pause=0;let n=t.length/2,i=[[.92,0],[.25,-.45],[.25,.45],[.5,0],[.1,0]];t.forEach((s,r)=>{let o=r%2?1:-1,l=i[Math.floor(r/2)];s.team=o,s.keeper=r<2&&n>1,s.home=[o*l[0]*(gt.hx-.9),l[1]*gt.hz],s.x=gt.x+s.home[0],s.z=gt.z+s.home[1],s.y=.11,s.cool=0})}kick(t,e,n,i,s){let r=this.ball,o=e-r.x,l=n-r.z,c=Math.hypot(o,l)||1;t.cool=.9,t.kicking=.42,t.play(t.act.Kick?"Kick":"Jog_Fwd_Loop",.1,!!t.act.Kick),t.act.Kick&&t.cur.setEffectiveTimeScale(1.5),t.yaw=Math.atan2(o,l),this.shot={t:.15,vx:o/c*i,vz:l/c*i,vy:s}}update(t){let e=this.ball,n=gt.hx-.7,i=gt.hz-.3;if(this.shot&&(this.shot.t-=t)<=0){let{vx:r,vz:o,vy:l}=this.shot;Object.assign(e,{vx:r,vz:o,vy:l}),this.shot=null}e.x+=e.vx*t,e.z+=e.vz*t,e.y+=e.vy*t,e.vy-=9.8*t,e.y<.11&&(e.y=.11,e.vy=Math.abs(e.vy)>1?-e.vy*.55:0);let s=Math.exp(-t*(e.y<.13?.75:.1));e.vx*=s,e.vz*=s,Math.abs(e.z)>i&&(e.z=Math.sign(e.z)*i,e.vz*=-.6),Math.abs(e.x)>n&&(Math.abs(e.z)<1.5&&e.y<2.1?(this.pause||(this.pause=2.2,this.goals=(this.goals||0)+1),e.vx*=.8,e.vz*=.8,Math.abs(e.x)>n+.8&&(e.x=Math.sign(e.x)*(n+.8),e.vx=0)):(e.x=Math.sign(e.x)*n,e.vx*=-.6)),this.pause&&(this.pause-=t)<=0&&(this.pause=0,Object.assign(e,{x:0,z:0,vx:0,vz:0,y:.9,vy:0})),e.m.position.set(gt.x+e.x,.11+e.y,gt.z+e.z),e.m.rotation.x+=e.vz*t*9,e.m.rotation.z-=e.vx*t*9;for(let r of[-1,1]){let o=this.p.filter(u=>u.team===r),l=o.filter(u=>!u.keeper),c=null,h=1e9;for(let u of l.length?l:o){let f=Math.hypot(u.x-gt.x-e.x,u.z-gt.z-e.z);f<h&&(h=f,c=u)}for(let u of o){let f=u.x-gt.x,d=u.z-gt.z,m,_,x=u.info.speed.run*.85;if(u.cool-=t,u.kicking>0){u.kicking-=t,u.v*=.9;continue}if(this.pause)m=u.home[0],_=u.home[1],x=u.info.speed.walk;else if(u.keeper){if(m=r*(n-.45),_=Math.max(-1.35,Math.min(1.35,e.z*.7+e.vz*.15)),x=2.6,Math.hypot(f-e.x,d-e.z)<.85&&e.y<2&&u.cool<0){this.kick(u,-r*2,(Ft()-.5)*9,7,2.8);continue}}else if(u===c){let S=Math.min(.7,h/5);if(m=e.x+e.vx*S+r*.25,_=e.z+e.vz*S,h<.75&&u.cool<0&&e.y<.7){if(Math.abs(-r*n-f)<8.5)this.kick(u,-r*(n+.5),(Ft()-.5)*3.4,10,1.2+Ft()*1.6);else{let P=Wl(l);P!==u&&Ft()<.5?this.kick(u,P.x-gt.x-r*2,P.z-gt.z,6.5,.4):this.kick(u,f-r*4,d+(Ft()-.5)*3,4.6,0)}continue}}else m=u.home[0]-r*1.5+e.x*.55,_=u.home[1]*.8+e.z*.3,x*=.8;m=Math.max(-n,Math.min(n,m)),_=Math.max(-i,Math.min(i,_));let y=m-f,w=_-d,R=Math.hypot(y,w),A=R<.25?0:Math.min(x,R*2.2);for(let S of this.p)if(S!==u){let I=u.x-S.x,P=u.z-S.z,z=Math.hypot(I,P);z<.8&&z>.01&&(y+=I/z*(.8-z)*3,w+=P/z*(.8-z)*3)}u.v+=(A-u.v)*Math.min(1,t*5);let E=Math.hypot(y,w)||1;u.x+=y/E*u.v*t,u.z+=w/E*u.v*t,u.turn(u.v>.4&&!u.keeper?Math.atan2(y,w):Math.atan2(e.x-f,e.z-d),t,9),u.gait(u.v)}}}},Do=class{constructor(t,e){this.k=t,this.sw=e,t.forEach((n,i)=>{n.y=.12,i<e.length&&i%2===0?(n.swing=e[i],n.play("Sitting_Idle_Loop")):(n.x=Rt.x+(Ft()-.5)*14,n.z=Rt.z+(Ft()-.5)*8,n.goal=null,n.wait=Ft()*2)}),this.spots=[[-3,-2.6],[-2,1],[-8,1.5],[3,.8],[8.5,1],[1,2.2],[-5,5.4],[8.5,-1.5],[2.6,5.2]]}update(t,e){this.sw.forEach((n,i)=>{let s=Math.sin(e*2+i*1.9)*.5;n.rotation.x=this.still?0:s});for(let n of this.k){if(n.swing){let h=n.swing.rotation.x;n.x=Rt.x+n.swing.position.x,n.y=2.5-Math.cos(h)*1.95+.05*n.info.height-n.info.seat,n.z=Rt.z+n.swing.position.z-Math.sin(h)*1.95,n.obj.rotation.x=0,n.yaw=0;continue}if(n.wait>0){n.wait-=t,n.v*=.85,n.gait(n.v);continue}n.goal||(n.goal=Wl(this.spots));let i=Rt.x+n.goal[0]-n.x,s=Rt.z+n.goal[1]-n.z,r=Math.hypot(i,s);if(r<.4){n.goal=null,n.wait=Ft()<.4?1+Ft()*4:.01;continue}let o=i/r,l=s/r;for(let h of this.k)if(h!==n&&!h.swing){let u=n.x-h.x,f=n.z-h.z,d=Math.hypot(u,f);d<1.1&&d>.01&&(o+=u/d*(1.1-d)*1.6,l+=f/d*(1.1-d)*1.6)}let c=Math.hypot(o,l)||1;n.v+=(n.info.speed.run*.62-n.v)*Math.min(1,t*3),n.x+=o/c*n.v*t,n.z+=l/c*n.v*t,n.turn(Math.atan2(o,l),t,7),n.gait(n.v)}}};var No=class{constructor(t){Object.assign(this,t),this.on=!1,this.keys=new Set,this.joy=[0,0],this.yaw=0,this.pitch=0,this.x=0,this.z=0,this.bob=0,this.v=0,this.bind()}bind(){let t=window,e={KeyW:"f",ArrowUp:"f",KeyS:"b",ArrowDown:"b",KeyA:"l",ArrowLeft:"l",KeyD:"r",ArrowRight:"r",ShiftLeft:"run"};this.off=[];let n=(r,o,l,c)=>{r.addEventListener(o,l,c),this.off.push(()=>r.removeEventListener(o,l,c))};n(t,"keydown",r=>{if(this.on){if(r.code==="Escape"){r.stopImmediatePropagation(),this.stop();return}e[r.code]&&(r.preventDefault(),r.stopImmediatePropagation(),this.keys.add(e[r.code])),r.code==="KeyE"&&this.door&&this.enter(this.door)}},!0),n(t,"keyup",r=>{this.on&&e[r.code]&&this.keys.delete(e[r.code])},!0),n(t,"blur",()=>this.keys.clear());let i=null;for(let r of["pointerdown","pointermove","pointerup","pointercancel","wheel","click"])n(this.canvas.parentNode||document,r,o=>{if(!(!this.on||o.target!==this.canvas)){if(o.stopPropagation(),r==="wheel"){o.preventDefault();return}if(r==="pointerdown")i={id:o.pointerId,x:o.clientX,y:o.clientY},this.canvas.setPointerCapture?.(o.pointerId);else if(r==="pointermove"&&i&&i.id===o.pointerId){let l=o.pointerType==="touch"?.0052:.0036;this.yaw+=(o.clientX-i.x)*l,this.pitch=Math.max(-1.1,Math.min(1.1,this.pitch+(o.clientY-i.y)*l)),i.x=o.clientX,i.y=o.clientY}else r!=="pointermove"&&(i=null)}},{capture:!0,passive:!1});let s=this.pad;if(s){let r=s.firstElementChild,o=44,l=null,c=u=>{let f=s.getBoundingClientRect(),d=u.clientX-f.left-f.width/2,m=u.clientY-f.top-f.height/2,_=Math.hypot(d,m),x=_>o?o/_:1;d*=x,m*=x,r.style.transform=`translate(${d}px,${m}px)`,this.joy=[d/o,-m/o]},h=()=>{l=null,this.joy=[0,0],r.style.transform=""};n(s,"pointerdown",u=>{l=u.pointerId,s.setPointerCapture(l),c(u),u.preventDefault()}),n(s,"pointermove",u=>{u.pointerId===l&&c(u)}),n(s,"pointerup",h),n(s,"pointercancel",h)}}start(t,e,n){this.on=!0,this.x=t,this.z=e,this.yaw=n,this.pitch=0,this.v=0,this.floor=0,this.keys.clear(),this.saved={p:this.camera.position.clone(),near:this.camera.near,fov:this.camera.fov},this.camera.near=.12,this.camera.fov=innerWidth<innerHeight?72:60,this.camera.updateProjectionMatrix(),this.onchange(!0)}stop(){this.on&&(this.on=!1,this.keys.clear(),this.camera.near=this.saved.near,this.camera.fov=this.saved.fov,this.camera.updateProjectionMatrix(),this.onchange(!1))}hit(t,e,n=.34){if(Math.abs(t)>wt.x+17||Math.abs(e)>wt.z+15)return!0;let i=this.rooms.free(t,e,n);if(i===!1||i===null&&we&&wo(t,e,ar+n*.6)||cn&&Math.hypot(t-cn.x,e-cn.z)<cn.r+n)return!0;for(let s of this.circles)if(Math.hypot(t-s.x,e-s.z)<s.r+n)return!0;for(let s of this.boxes){let r=t-s.x,o=e-s.z;if(s.rot){let l=Math.cos(s.rot),c=Math.sin(s.rot);[r,o]=[r*l-o*c,r*c+o*l]}if(Math.abs(r)<s.hx+n&&Math.abs(o)<s.hz+n)return!0}for(let s of this.cars()){let r=t-s.obj.position.x,o=e-s.obj.position.z,l=Math.sin(s.yaw||0),c=Math.cos(s.yaw||0);if(s.obj.visible&&Math.abs(r*l+o*c)<s.length/2+n&&Math.abs(r*c-o*l)<(s.half||1)+n)return!0}return!1}update(t){let e=this.keys,n=(e.has("f")?1:0)-(e.has("b")?1:0)+this.joy[1],i=(e.has("r")?1:0)-(e.has("l")?1:0)+this.joy[0],s=Math.hypot(n,i);s>1&&(n/=s,i/=s);let r=Math.min(1,s)*(e.has("run")?3.4:1.75);this.v+=(r-this.v)*Math.min(1,t*9),s>.05&&(this.f=n/(s>1?1:s),this.r=i/(s>1?1:s));let o=Math.sin(this.yaw),l=Math.cos(this.yaw),c=((this.f||0)*o-(this.r||0)*l)*this.v*t,h=((this.f||0)*l+(this.r||0)*o)*this.v*t,u=this.hit(this.x,this.z);(u||!this.hit(this.x+c,this.z))&&(this.x+=c),(u||!this.hit(this.x,this.z+h))&&(this.z+=h),this.bob+=this.v*t*4.3,this.floor=(this.floor||0)+(this.rooms.y(this.x,this.z)-(this.floor||0))*Math.min(1,t*10);let f=this.floor+1.65+(this.still?0:Math.sin(this.bob)*.018*Math.min(1,this.v)),d=Math.cos(this.pitch);this.camera.position.set(this.x,f,this.z),this.camera.lookAt(this.x+o*d,f-Math.sin(this.pitch),this.z+l*d);let m=this.rooms.exitAt(this.x,this.z),_=m?m.block+1+m.kind:null;this.exit=m,_!==this.door&&(this.door=_,this.ondoor(m))}dispose(){this.off.forEach(t=>t())}};var Xl={_:"The finish styles of the example (PROMPT_PLANHO_GUNOGUN): the same colours on the colour plan (Blender, render_plans.py) and in the 3D tour (tour-city home.js). \xAB\u041C\u0435\u0431\u0435\u043B\u044C \u0438 \u043E\u0442\u0434\u0435\u043B\u043A\u0430 \u2014 \u043F\u0440\u0438\u043C\u0435\u0440\xBB. parquet/tile/oak: [colour 1, colour 2, joint].",modern:{parquet:["#c8a47c","#ba966d","#9c7a55"],tile:["#e4e0da","#dcd7cf","#b9b4ac"],oak:["#c49a6c","#b88c5e"],wall:"#f3f0ea",fabric:"#cfc4b4",fabric2:"#8f8578",rug:"#d9cfc0"},classic:{parquet:["#9a6a43","#8c5d39","#6e4629"],tile:["#ece6da","#e2dacb","#c4b9a4"],oak:["#7a4e2e","#6c4326"],wall:"#efe6d6",fabric:"#b9a07a",fabric2:"#6f5a45",rug:"#a8824f"},dark:{parquet:["#5e4a3a","#544233","#3a2e24"],tile:["#7d7a76","#73706c","#55524e"],oak:["#4a3a2d","#403226"],wall:"#d7d3cd",fabric:"#5c5f63",fabric2:"#3a3c3f",rug:"#6d6a66"},light:{parquet:["#e2cfb3","#d8c4a6","#bfa98a"],tile:["#f4f3f0","#ecebe7","#cfcdc8"],oak:["#dcc29e","#d1b691"],wall:"#fbfaf7",fabric:"#e8e2d8",fabric2:"#b9b2a7",rug:"#efe8dc"}};var cr=new D;function Ve(a,t,e,n,i,s){let r=2*Math.PI*i/4,o=Math.max(s-2*i,0),l=Math.PI/4;cr.copy(t),cr[n]=0,cr.normalize();let c=.5*r/(r+o),h=1-cr.angleTo(a)/l;return Math.sign(cr[e])===1?h*c:o/(r+o)+c+c*(1-h)}var Uo=class a extends Fe{constructor(t=1,e=1,n=1,i=2,s=.1){let r=i*2+1;if(s=Math.min(t/2,e/2,n/2,s),super(1,1,1,r,r,r),this.type="RoundedBoxGeometry",this.parameters={width:t,height:e,depth:n,segments:i,radius:s},r===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let l=new D,c=new D,h=new D(t,e,n).divideScalar(2).subScalar(s),u=this.attributes.position.array,f=this.attributes.normal.array,d=this.attributes.uv.array,m=u.length/6,_=new D,x=.5/r;for(let y=0,w=0;y<u.length;y+=3,w+=2)switch(l.fromArray(u,y),c.copy(l),c.x-=Math.sign(c.x)*x,c.y-=Math.sign(c.y)*x,c.z-=Math.sign(c.z)*x,c.normalize(),u[y+0]=h.x*Math.sign(l.x)+c.x*s,u[y+1]=h.y*Math.sign(l.y)+c.y*s,u[y+2]=h.z*Math.sign(l.z)+c.z*s,f[y+0]=c.x,f[y+1]=c.y,f[y+2]=c.z,Math.floor(y/m)){case 0:_.set(1,0,0),d[w+0]=Ve(_,c,"z","y",s,n),d[w+1]=1-Ve(_,c,"y","z",s,e);break;case 1:_.set(-1,0,0),d[w+0]=1-Ve(_,c,"z","y",s,n),d[w+1]=1-Ve(_,c,"y","z",s,e);break;case 2:_.set(0,1,0),d[w+0]=1-Ve(_,c,"x","z",s,t),d[w+1]=Ve(_,c,"z","x",s,n);break;case 3:_.set(0,-1,0),d[w+0]=1-Ve(_,c,"x","z",s,t),d[w+1]=1-Ve(_,c,"z","x",s,n);break;case 4:_.set(0,0,1),d[w+0]=1-Ve(_,c,"x","y",s,t),d[w+1]=1-Ve(_,c,"y","x",s,e);break;case 5:_.set(0,0,-1),d[w+0]=Ve(_,c,"x","y",s,t),d[w+1]=1-Ve(_,c,"y","x",s,e);break}}static fromJSON(t){return new a(t.width,t.height,t.depth,t.segments,t.radius)}};var ve=2.7,Ch=2.4,Ih=.8,Rn=2.1,ql=(a,t)=>(a.plans.THICK[t]||.12)*(t==="outer"?.7:1)/2,Yl=null,un=(a,t,e,n)=>{let i=document.createElement("canvas");i.width=a,i.height=t,e(i.getContext("2d"),a,t);let s=new xi(i);return s.colorSpace=Wt,s.wrapS=s.wrapT=bn,s.anisotropy=4,n&&s.repeat.set(1/n,1/n),s},Kl=7,ae=()=>(Kl=Kl*16807%2147483647)/2147483647;function am(){if(Yl)return Yl;Kl=7;let a=un(512,512,(x,y,w)=>{for(let R=0;R<8;R++)for(let A=-1;A<3;A++){let E=A*256+R*97%256,S=R*64,I=ae()*26-13;x.fillStyle=`rgb(${188+I},${148+I},${104+I*.8})`,x.fillRect(E,S,255,63),x.strokeStyle="rgba(96,62,32,.13)",x.lineWidth=1;for(let P=0;P<7;P++){let z=S+6+P*8+ae()*4;x.beginPath(),x.moveTo(E+3,z),x.bezierCurveTo(E+80,z+ae()*6-3,E+170,z+ae()*6-3,E+252,z),x.stroke()}x.fillStyle="rgba(70,44,22,.42)",x.fillRect(E,S+63,256,1),x.fillRect(E+255,S,1,64)}});a.repeat.set(1/2.4,1/1.6);let t=(x,y,w,R,A)=>un(256,256,(E,S,I)=>{let P=S/w;for(let z=0;z<w;z++)for(let V=0;V<w;V++){let j=(ae()-.5)*A;E.fillStyle=`rgb(${x.map(Y=>Math.max(0,Math.min(255,Y+j))).join()})`,E.fillRect(z*P,V*P,P,P)}E.strokeStyle=y,E.lineWidth=3;for(let z=0;z<=w;z++)E.beginPath(),E.moveTo(z*P,0),E.lineTo(z*P,I),E.moveTo(0,z*P),E.lineTo(S,z*P),E.stroke()},R),e=un(256,256,(x,y,w)=>{x.fillStyle="#f6f3ee",x.fillRect(0,0,y,w);for(let R=0;R<2600;R++)x.fillStyle=`rgba(${ae()>.5?"255,255,255":"120,104,84"},${.015+ae()*.03})`,x.fillRect(ae()*y,ae()*w,1+ae()*2,1+ae())},1.6),n=un(128,128,(x,y,w)=>{x.fillStyle="#fff",x.fillRect(0,0,y,w);for(let R=0;R<y;R+=4)for(let A=0;A<w;A+=4)x.fillStyle=`rgba(0,0,0,${(R+A)/4%2?.07:.015+ae()*.03})`,x.fillRect(R,A,4,4)}),i=un(256,256,(x,y,w)=>{x.fillStyle="#fff",x.fillRect(0,0,y,w);for(let R=0;R<90;R++){let A=ae()*w;x.strokeStyle=`rgba(60,34,14,${.04+ae()*.1})`,x.lineWidth=.6+ae()*1.6,x.beginPath(),x.moveTo(0,A),x.bezierCurveTo(y/3,A+ae()*8-4,y*2/3,A+ae()*8-4,y,A),x.stroke()}}),s=un(256,256,(x,y,w)=>{x.fillStyle="#fff",x.fillRect(0,0,y,w),x.strokeStyle="rgba(0,0,0,.28)",x.lineWidth=3,x.strokeRect(12,12,y-24,w-24),x.lineWidth=1.5,x.strokeRect(20,20,y-40,w-40),x.strokeStyle="rgba(0,0,0,.15)";for(let R=0;R<6;R++)for(let A=0;A<6;A++){let E=46+R*33,S=46+A*33;x.beginPath(),x.moveTo(E,S-11),x.lineTo(E+11,S),x.lineTo(E,S+11),x.lineTo(E-11,S),x.closePath(),x.stroke()}}),r=[["#e8ddcb","#b4603f","#2e4d4a","#d9a35b"],["#dfe5e6","#37536b","#c98b5a","#8fa9a2"]].map(([x,y,w,R])=>un(256,192,(E,S,I)=>{E.fillStyle=x,E.fillRect(0,0,S,I),E.fillStyle=R,E.beginPath(),E.arc(S*.66,I*.36,26,0,7),E.fill(),E.fillStyle=w,E.beginPath(),E.moveTo(0,I*.75),E.quadraticCurveTo(S*.3,I*.35,S*.62,I*.72),E.quadraticCurveTo(S*.85,I*.5,S,I*.66),E.lineTo(S,I),E.lineTo(0,I),E.fill(),E.fillStyle=y,E.beginPath(),E.moveTo(0,I*.9),E.quadraticCurveTo(S*.45,I*.6,S,I*.92),E.lineTo(S,I),E.lineTo(0,I),E.fill()})),o=un(64,128,(x,y,w)=>{let R=x.createLinearGradient(0,0,y,w);R.addColorStop(0,"#c9d4d6"),R.addColorStop(.45,"#9fb0b4"),R.addColorStop(.55,"#dbe4e5"),R.addColorStop(1,"#8ea0a5"),x.fillStyle=R,x.fillRect(0,0,y,w)}),l=un(64,64,x=>{let y=x.createRadialGradient(32,32,6,32,32,32);y.addColorStop(0,"rgba(30,20,10,.5)"),y.addColorStop(.55,"rgba(30,20,10,.3)"),y.addColorStop(1,"rgba(30,20,10,0)"),x.fillStyle=y,x.fillRect(0,0,64,64)}),c=un(4,64,(x,y,w)=>{let R=x.createLinearGradient(0,w,0,0);R.addColorStop(0,"rgba(46,32,18,.3)"),R.addColorStop(.35,"rgba(46,32,18,.11)"),R.addColorStop(1,"rgba(46,32,18,0)"),x.fillStyle=R,x.fillRect(0,0,y,w)}),h=x=>new $e(Object.assign({roughness:.85,metalness:0},x)),u=x=>new Dt(x),f=new oe(1,1,36,1);{let x=f.attributes.position;for(let y=0;y<x.count;y++)x.setZ(y,Math.sin((x.getX(y)+.5)*Math.PI*12)*.5);f.computeVertexNormals()}let d={parquet:h({map:a,roughness:.5}),wet:h({map:t([218,217,211],"#b9b5ab",2,1.2,7),roughness:.3}),deck:h({map:t([196,184,166],"#9d9484",4,1.2,10),roughness:.8}),wall:h({map:e,roughness:.95}),facade:h({color:"#d9d2c4",roughness:.9}),bathWall:h({map:t([232,235,233],"#c3cac8",2,.8,5),roughness:.6}),splash:h({map:t([214,224,221],"#f2f2ee",4,.5,12),roughness:.25}),ceiling:h({color:"#f4f1ea",roughness:.97}),glass:h({color:"#b9d2dc",roughness:.05,transparent:!0,opacity:.12,depthWrite:!1}),frosted:h({color:"#e9f1f2",roughness:.6,transparent:!0,opacity:.72,depthWrite:!1}),edge:u({map:c,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),matte:h({roughness:.82}),satin:h({roughness:.42}),gloss:h({roughness:.14}),metal:h({roughness:.32,metalness:.35}),fabric:h({map:n,roughness:1}),wood:h({map:i,roughness:.55}),drape:h({map:n,roughness:1,side:ir}),pane:h({roughness:.05,transparent:!0,opacity:.2,depthWrite:!1}),rug:h({map:s,roughness:1}),mirror:u({map:o}),glow:u({}),blob:u({map:l,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),art0:h({map:r[0],roughness:.9}),art1:h({map:r[1],roughness:.9})},m=new oe(1,1);m.rotateX(-Math.PI/2);let _={box:new Fe(1,1,1),soft:new Uo(1,1,1,2,.14),cyl:new Zn(.5,.5,1,18),cone:new Zn(.34,.5,1,18),ball:new nn(.5,14,10),drape:f,flat:m,pic:new oe(1,1)};return Yl={mats:d,geos:_}}var Jl=class{constructor(){this.by={}}quad(t,e,n,i,s,r){var f;let o=(f=this.by)[t]||(f[t]={p:[],n:[],u:[],i:[]}),l=o.p.length/3,c=new D().subVectors(n,e),h=new D().subVectors(s,e),u=c.cross(h).normalize();for(let[d,m]of[e,n,i,s].entries())o.p.push(m.x,m.y,m.z),o.n.push(u.x,u.y,u.z),o.u.push(r[d][0],r[d][1]);o.i.push(l,l+1,l+2,l,l+2,l+3)}face(t,e,n,i,s,r,o,l,c){if(o-r<.005)return;let h=Math.hypot(i-e,s-n);if(h<.01)return;let u=(_,x,y)=>new D(_+l.x*c,x,y+l.z*c),f=(s-n)*l.x-(i-e)*l.z>0,d=f?[i,s]:[e,n],m=f?[e,n]:[i,s];this.quad(t,u(d[0],r,d[1]),u(m[0],r,m[1]),u(m[0],o,m[1]),u(d[0],o,d[1]),[[0,r],[h,r],[h,o],[0,o]])}build(t,e,n){for(let i in this.by){let s=this.by[i],r=new jt;r.setAttribute("position",new Lt(s.p,3)),r.setAttribute("normal",new Lt(s.n,3)),r.setAttribute("uv",new Lt(s.u,2)),r.setIndex(s.i);let o=new Ut(r,t[i]);o.name=i,o.receiveShadow=i!=="edge"&&i!=="glass",o.castShadow=n(i),i==="edge"&&(o.renderOrder=1),(i==="glass"||i==="frosted")&&(o.renderOrder=3),e.add(o)}}},O={white:"#f3f1ec",cream:"#e9e2d4",oak:"#c79a68",walnut:"#8a5f3d",dark:"#2c2d30",steel:"#c4c8ca",top:"#4a4743",sand:"#cdbda4",clay:"#b9785a",sage:"#93a393",sea:"#4f6b78",linen:"#ddd4c4",leaf:"#4f7d45",leaf2:"#6c9a56",pot:"#b98d6b",green:"#2f5d57"},St=class{constructor(t,e,n){this.o=t,this.w=e,this.d=n,this.parts=[]}add(t,e,n,i,s,r,o,l,c,h=0,u=0,f=0){return this.parts.push({mat:t,geo:e,color:n,w:i,h:s,d:r,x:o,y:l,z:c,rx:h,ry:u,rz:f}),this}box(t,e,n,i,s,r,o,l,c="box"){return this.add(t,c,e,n,i,s,r,o+i/2,l)}cyl(t,e,n,i,s,r,o){return this.add(t,"cyl",e,n*2,i,n*2,s,r+i/2,o)}plant(t,e,n=1,i=0){this.add("matte","cone",O.pot,.34*n,.32*n,.34*n,t,i+.16*n,e,Math.PI);for(let s=0;s<13;s++){let r=s*2.4,o=(.07+s%4*.045)*n,l=(.5+s%5*.15)*n;this.add("matte","ball",s%3?O.leaf:O.leaf2,.13*n,.42*n,.035*n,t+Math.sin(r)*o,i+l,e+Math.cos(r)*o,.5*Math.cos(r),r,-.35*Math.sin(r))}return this}lamp(t,e,n){return this.cyl("metal",O.steel,.07,.02,t,e,n).cyl("metal",O.steel,.012,.2,t,e,n).add("glow","cone","#ffe6bd",.2,.17,.2,t,e+.27,n)}books(t,e,n,i){let s=[O.sea,O.clay,O.linen,O.sage,O.walnut,O.white];for(let r=t,o=0;r<e-.03;o++){let l=.022+o%3*.009;this.box("matte",s[o*5%6],l,.17+o%4*.018,.14,r+l/2,n,i),r+=l+.003}return this}},at={sofa(a){let t=new St("sofa",a,.95),e=a>1.9?3:2,n=(a-.36)/e;t.box("fabric",O.sea,a,.3,.9,0,.1,.47,"soft").box("fabric",O.sea,a,.55,.24,0,.28,.14,"soft");for(let i of[-1,1])t.box("fabric",O.sea,.2,.5,.9,i*(a/2-.1),.12,.47,"soft");for(let i=0;i<e;i++){let s=-a/2+.18+n*(i+.5);t.box("fabric","#5f7c89",n-.02,.16,.64,s,.36,.57,"soft").add("fabric","soft","#5f7c89",n-.03,.4,.16,s,.68,.29,-.16)}t.add("fabric","soft",O.linen,.42,.4,.13,-a/2+.42,.7,.44,-.3,0,.08).add("fabric","soft",O.clay,.4,.38,.13,a/2-.42,.69,.44,-.3,0,-.1);for(let i of[-1,1])for(let s of[.12,.82])t.cyl("wood",O.walnut,.025,.11,i*(a/2-.12),0,s);return t},tv(a){let t=new St("tv",a,.42);t.box("wood",O.walnut,a,.38,.4,0,.1,.2).box("matte",O.dark,a-.1,.1,.32,0,0,.18);let e=a>1.5?3:2;for(let i=0;i<e;i++)t.box("satin",O.cream,a/e-.03,.31,.018,-a/2+a/e*(i+.5),.135,.405);let n=Math.min(1.35,a-.1);return t.box("satin","#15171a",n,n*.56,.04,0,.66,.09).box("matte",O.dark,.3,.02,.2,0,.48,.14).box("matte",O.dark,.05,.18,.04,0,.49,.09),t.plant(-a/2+.14,.2,.38,.48),t},coffee(){let a=new St("coffee",1.9,1.35);a.low=!0,a.box("rug","#d9c3a5",1.9,.012,1.35,0,.002,.675).box("wood",O.oak,.95,.045,.55,0,.36,.675).box("wood",O.oak,.85,.025,.46,0,.14,.675);for(let t of[-1,1])for(let e of[-1,1])a.box("metal",O.dark,.03,.36,.03,t*.43,0,.675+e*.23);return a.books(-.3,-.18,.405,.67).cyl("gloss",O.white,.05,.12,.22,.405,.66),a},shelf(a){let t=new St("shelf",a,.34);t.tall=!0;for(let e of[-1,1])t.box("wood",O.oak,.03,1.95,.32,e*(a/2-.015),0,.16);t.box("wood",O.oak,a-.04,1.93,.012,0,0,.008);for(let e=0;e<6;e++){let n=.06+e*.372;t.box("wood",O.oak,a-.05,.025,.31,0,n,.16),e<5&&(t.books(-a/2+.05+e%2*.16,-a/2+.05+e%2*.16+a*.42,n+.025,.15),e%2?t.cyl("gloss",O.clay,.05,.14,a/2-.14,n+.025,.16):t.box("fabric",O.linen,.2,.16,.2,a/2-.16,n+.025,.16))}return t},plant(){return new St("plant",.5,.5).plant(0,.25,1.15)},floorlamp(){return new St("floor lamp",.4,.4).cyl("metal",O.dark,.14,.025,0,0,.2).cyl("metal",O.dark,.012,1.45,0,.02,.2).add("glow","cone","#ffe6bd",.36,.28,.36,0,1.56,.2)},armchair(){let a=new St("armchair",.8,.8);a.box("fabric",O.clay,.78,.3,.74,0,.12,.4,"soft").box("fabric",O.clay,.76,.5,.2,0,.34,.12,"soft");for(let t of[-1,1]){a.box("fabric",O.clay,.15,.42,.72,t*.32,.16,.4,"soft");for(let e of[.12,.68])a.cyl("wood",O.walnut,.02,.13,t*.3,0,e)}return a},bed(a,t){let e=new St("bed",t,2.12),n=t>a+.3;e.box("fabric",O.sand,a+.12,1.02,.09,0,0,.045,"soft").box("wood",O.walnut,a+.06,.2,2.02,0,.08,1.09).box("fabric",O.white,a,.2,1.96,0,.27,1.08,"soft").box("fabric",O.sage,a+.05,.13,1.38,0,.38,1.4,"soft").box("fabric",O.linen,a+.06,.135,.36,0,.385,.86,"soft");let i=a>1.2?2:1;for(let s=0;s<i;s++){let r=i>1?(s-.5)*a*.5:0;e.add("fabric","soft",O.white,Math.min(.66,a*.46),.15,.44,r,.55,.36,.22).add("fabric","soft",O.clay,.38,.13,.34,r,.62,.52,.75)}for(let s of[-1,1])for(let r of[.2,1.98])e.box("wood",O.walnut,.06,.09,.06,s*(a/2-.08),0,r);if(n)for(let s of[-1,1]){let r=s*(a/2+.06+(t-a-.12)/4),o=Math.min(.44,(t-a-.14)/2);e.box("wood",O.walnut,o,.36,.38,r,.1,.2).box("satin",O.cream,o-.05,.13,.012,r,.29,.395).box("satin",O.cream,o-.05,.13,.012,r,.13,.395).lamp(r,.46,.18);for(let l of[-1,1])for(let c of[.05,.35])e.box("wood",O.walnut,.03,.1,.03,r+l*(o/2-.03),0,c)}return e},wardrobe(a,t){let e=new St(t?"closet":"wardrobe",a,.62);e.tall=!0,e.box("matte",O.dark,a-.04,.08,.54,0,0,.28).box("wood",t?O.oak:O.cream,a,2.32,.58,0,.08,.29);let n=Math.max(2,Math.round(a/.6)),i=a/n;for(let s=0;s<n;s++){let r=-a/2+i*(s+.5);t&&s===n>>1?e.box("mirror","#ffffff",i-.03,2.24,.012,r,.12,.588):(e.box("satin",t?O.cream:"#f0ebe0",i-.012,2.28,.022,r,.1,.59),t||e.box("metal",O.steel,.014,.34,.02,r+(s%2?-1:1)*(i/2-.05),1,.608))}if(t)for(let s of[.08,2.385])e.box("metal",O.steel,a,.022,.05,0,s,.59);return e},desk(a){let t=new St("desk",a,1);t.box("wood",O.oak,a,.035,.56,0,.72,.28);for(let e of[-1,1])for(let n of[.06,.5])t.box("metal",O.dark,.035,.72,.035,e*(a/2-.05),0,n);return t.box("satin","#17191c",.52,.32,.02,0,.85,.14).box("metal",O.steel,.16,.1,.1,0,.755,.14).lamp(a/2-.14,.755,.14),hr(t,0,.72,Math.PI),t},kitchen([a,t]){let e=new St("kitchen",a,.64),n=a>=2.2?.62:0;e.tall=!0;let i=-a/2;n&&e.box("metal","#d4d7d8",n-.03,1.96,.6,i+n/2,.04,.31).box("matte",O.dark,n-.06,.04,.5,i+n/2,0,.28).box("matte","#8f9496",n-.03,.012,.004,i+n/2,.72,.612).box("metal",O.steel,.022,.5,.03,i+n-.08,.86,.625).box("metal",O.steel,.022,.3,.03,i+n-.08,.36,.625);let s=a-n,r=Math.max(2,Math.round(s/.6)),o=s/r,l=f=>i+n+o*(f+.5),c=i+n+s/2;e.box("matte",O.dark,s,.1,.5,c,0,.25).box("satin",O.white,s,.76,.56,c,.1,.28).box("satin",O.top,s+.005,.04,.62,c,.86,.31);let h=r-1,u=0;for(let f=0;f<r;f++){let d=l(f);if(f===h){e.box("satin","#1b1c1f",o-.02,.58,.02,d,.2,.575).box("gloss","#2f3236",o-.12,.34,.006,d,.28,.588).box("metal",O.steel,o-.1,.02,.03,d,.69,.6).box("gloss","#131416",o-.06,.012,.5,d,.9,.3);for(let m of[-.12,.12])for(let _ of[.18,.42])e.cyl("matte","#3a3d42",.075,.004,d+m,.912,_)}else{let m=f===1&&r>2?3:1;for(let _=0;_<m;_++)e.box("satin",O.sage,o-.012,.74/m-.012,.02,d,.11+.74/m*_,.575).box("metal",O.steel,.16,.014,.022,d,.11+.74/m*(_+1)-.06,.592);f===u&&e.box("metal","#aeb3b6",o-.14,.012,.4,d,.897,.31).box("metal","#7f8588",o-.22,.014,.3,d,.897,.33).cyl("metal",O.steel,.016,.26,d,.9,.1).add("metal","cyl",O.steel,.026,.18,.026,d,1.15,.18,Math.PI/2)}}for(let f=0;f<r-1;f++)e.box("satin",O.white,o,.72,.33,l(f),1.46,.165).box("satin","#f6f4ef",o-.012,.7,.018,l(f),1.47,.338).box("metal",O.steel,.12,.012,.018,l(f),1.5,.352);if(e.box("glow","#fff1d6",s-o-.1,.012,.03,c-o/2,1.448,.24),e.box("metal",O.steel,o-.06,.07,.46,l(h),1.6,.24).box("metal",O.steel,.26,.75,.24,l(h),1.67,.14).cyl("gloss","#a8442f",.1,.12,l(h)+.12,.916,.2),e.splash=[i+n,a/2],t){for(let f of e.parts)f.x=-f.x;e.splash=[-a/2,-i-n]}return e.fridge=t?a/2:-a/2,e},table(a,t){let e=t||.85,n=new St("table",a>2?e:.8,a>2?1.85:1.8),i=n.d/2;n.box("wood",O.oak,n.w,.035,.8,0,.72,i);for(let r of[-1,1])for(let o of[-1,1])n.box("wood",O.oak,.045,.72,.045,r*(n.w/2-.06),0,i+o*.34);let s=a>2&&n.w>1.1?[-n.w/4,n.w/4]:[0];for(let r of s)hr(n,r,i-.6,0),hr(n,r,i+.6,Math.PI);return n.cyl("gloss",O.white,.045,.16,0,.755,i).plant(0,i,.3,.8),n},tub(a){let t=new St("tub",a,.75);return t.box("gloss",O.white,a,.56,.74,0,0,.375).box("gloss","#dfe7e8",a-.16,.008,.56,0,.557,.385,"box").box("gloss","#cfe0e3",a-.3,.006,.44,0,.564,.385),t.cyl("metal",O.steel,.014,1.35,-a/2+.16,.62,.05).add("metal","cyl",O.steel,.18,.02,.18,-a/2+.16,1.98,.16).box("metal",O.steel,.03,.03,.14,-a/2+.16,.7,.09),t.box("pane","#cfe6ea",a*.5,1.4,.012,-a/4,.56,.72).box("metal",O.steel,.02,1.4,.02,0,.56,.72),t},shower(a=.9){let t=new St("shower",a,.9);t.box("gloss",O.white,a,.07,.9,0,0,.45).cyl("metal",O.steel,.04,.006,0,.07,.45).box("pane","#cfe6ea",a,1.95,.012,0,.07,.885).box("pane","#cfe6ea",.012,1.95,.88,a/2-.01,.07,.45);for(let e of[.01-a/2,a/2-.01])t.box("metal",O.steel,.02,1.97,.02,e,.07,.885);return t.box("metal",O.steel,a,.022,.022,0,2.02,.885).cyl("metal",O.steel,.014,1.2,0,.95,.05).add("metal","cyl",O.steel,.2,.02,.2,0,2.1,.2).box("metal",O.steel,.025,.025,.2,0,2.12,.12),t},sink(a){let t=new St("sink",a,.48);return t.box("matte",O.dark,a-.06,.08,.38,0,0,.2).box("wood",O.oak,a,.68,.45,0,.08,.225).box("satin",O.cream,a/2-.015,.58,.016,-a/4,.13,.456).box("satin",O.cream,a/2-.015,.58,.016,a/4,.13,.456).box("gloss",O.white,a,.1,.47,0,.76,.235,"soft").add("gloss","ball","#dfe7e8",a*.6,.05,.3,0,.855,.26).cyl("metal",O.steel,.014,.16,0,.85,.07).add("metal","cyl",O.steel,.022,.12,.022,0,1,.12,Math.PI/2),t.box("satin",O.white,a,.7,.13,0,1.2,.065).box("mirror","#ffffff",a-.04,.64,.006,0,1.23,.134).box("glow","#fff4df",a*.7,.025,.05,0,1.92,.12),t},toilet(){let a=new St("toilet",.42,.66);return a.box("gloss",O.white,.38,.4,.17,0,.42,.095,"soft").add("gloss","cone",O.white,.34,.4,.4,0,.2,.38,Math.PI).add("gloss","ball",O.white,.39,.13,.52,0,.4,.39).add("satin","cyl","#ece9e2",.37,.03,.48,0,.455,.4).box("metal",O.steel,.07,.012,.04,0,.82,.095),a},washer(){let a=new St("washer",.62,.6);return a.box("satin",O.white,.6,.85,.56,0,0,.29).add("metal","cyl","#9aa0a3",.36,.02,.36,0,.42,.572,Math.PI/2).add("gloss","cyl","#3a444a",.28,.02,.28,0,.42,.58,Math.PI/2).box("satin","#d9dcdc",.56,.1,.01,0,.73,.573),a},bench(a){let t=new St("bench",a,.38);t.box("wood",O.walnut,a,.04,.36,0,.12,.18).box("wood",O.walnut,a,.04,.36,0,.38,.18).box("fabric",O.clay,a-.04,.07,.34,0,.42,.18,"soft");for(let e of[-1,1])t.box("wood",O.walnut,.04,.42,.36,e*(a/2-.02),0,.18);for(let e of[-.14,.02])t.box("satin",O.dark,.1,.07,.26,e,.16,.2,"soft");t.box("wood",O.walnut,a,.12,.022,0,1.68,.012);for(let e=0;e<4;e++)t.add("metal","cyl",O.dark,.02,.07,.02,-a/2+a/4*(e+.5),1.73,.05,Math.PI/2);return t.box("fabric",O.green,.3,.86,.1,-a/2+a/8,.84,.075,"soft"),t},hooks(a){let t=new St("hooks",a,.14),e=a>.6?4:2;t.hung=!0,t.box("wood",O.walnut,a,.12,.022,0,1.68,.012);for(let i=0;i<e;i++)t.add("metal","cyl",O.dark,.02,.07,.02,-a/2+a/e*(i+.5),1.73,.05,Math.PI/2);t.box("fabric",O.green,Math.min(.32,a*.6),.9,.1,-a/2+a/e/2+.06,.8,.075,"soft");let n=a/2-a/e/2;return t.box("fabric",O.clay,.06,.75,.035,n-.03,.98,.05).box("fabric",O.clay,.06,.55,.035,n+.035,1.18,.05)},hallmirror(a){let t=new St("mirror",a,.05);return t.hung=!0,t.box("wood",O.walnut,a,1.5,.024,0,.45,.014).box("mirror","#ffffff",a-.07,1.43,.006,0,.485,.029)},picture(a,t){let e=new St("picture",a,.04);e.hung=!0;let n=a*.72;return e.box("wood",O.walnut,a,n,.022,0,1.62-n/2,.013).box("matte",O.white,a-.05,n-.05,.004,0,1.645-n/2,.025).add("art"+t%2,"pic","#ffffff",a-.16,n-.14,.001,0,1.62,.029)},towels(){let a=new St("towel rail",.5,.1);a.hung=!0;for(let t of[-.23,.23])a.cyl("metal",O.steel,.014,.8,t,.95,.06);for(let t=0;t<7;t++)a.add("metal","cyl",O.steel,.02,.46,.02,0,1+t*.12,.06,0,0,Math.PI/2);for(let t of[-.23,.23])a.box("metal",O.steel,.02,.02,.06,t,1.35,.03);return a.box("fabric",O.clay,.34,.44,.035,0,1.16,.075,"soft"),a},pouf(){return new St("pouf",.5,.5).add("fabric","cyl",O.sand,.48,.42,.48,0,.21,.25)},outdoor(){let a=new St("balcony table",1.5,.62);return a.cyl("wood",O.oak,.24,.03,0,.6,.31).cyl("metal",O.dark,.02,.6,0,0,.31).cyl("metal",O.dark,.15,.015,0,0,.31),hr(a,-.5,.31,Math.PI/2),hr(a,.5,.31,-Math.PI/2),a}};function hr(a,t,e,n){let i=Math.cos(n),s=Math.sin(n),r=(l,c)=>[t+l*i+c*s,e-l*s+c*i],o=(l,c,h,u,f,d,m,_,x,y=0)=>{let[w,R]=r(d,_);a.add(l,x||"box",c,h,u,f,w,m+u/2,R,y,n,0)};o("fabric",O.sand,.42,.06,.42,0,.42,0,"soft"),o("fabric",O.sand,.42,.4,.05,0,.5,-.19,"soft");for(let l of[-.18,.18])for(let c of[-.18,.18])o("wood",O.walnut,.032,.43,.032,l,0,c)}var zo=(a,t,e,n,i,s)=>{let r=i-e,o=s-n,l=Math.max(0,Math.min(1,((a-e)*r+(t-n)*o)/(r*r+o*o||1)));return Math.hypot(a-e-r*l,t-n-o*l)},Cn=(a,t,e)=>{let n=!1;for(let i=0,s=a.length-1;i<a.length;s=i++)a[i].y>e!=a[s].y>e&&t<(a[s].x-a[i].x)*(e-a[i].y)/(a[s].y-a[i].y)+a[i].x&&(n=!n);return n};function us(a,t){let e=1e9;for(let n of[a,t])for(let i=0;i<2;i++){let s=n[i+1][0]-n[i][0],r=n[i+1][1]-n[i][1],o=Math.hypot(s,r)||1,l=-r/o,c=s/o,h=_=>{let x=_.map(([y,w])=>y*l+w*c);return[Math.min(...x),Math.max(...x)]},[u,f]=h(a),[d,m]=h(t);if(e=Math.min(e,Math.min(f,m)-Math.max(u,d)),e<=0)return e}return e}var Ph=(a,t,e,n,i)=>{let[s,r,,o]=a,l=r[0]-s[0],c=r[1]-s[1],h=o[0]-s[0],u=o[1]-s[1],f=l*l+c*c,d=h*h+u*u,m=0,_=1;for(let[x,y,w]of[[l,c,f],[h,u,d]]){let R=((t-s[0])*x+(e-s[1])*y)/w,A=((n-t)*x+(i-e)*y)/w;if(Math.abs(A)<1e-9){if(R<=0||R>=1)return!1;continue}let E=(0-R)/A,S=(1-R)/A;m=Math.max(m,Math.min(E,S)),_=Math.min(_,Math.max(E,S))}return _-m>1e-6},Zl={};function lm(a,t){let e=Xl[t],n=Xl.modern;if(!e||t==="modern")return a;if(Zl[t])return Zl[t];let i=(s,r,o)=>{let l=s.clone(),c=new pt(r),h=new pt(o);return l.color.setRGB(c.r/Math.max(.05,h.r),c.g/Math.max(.05,h.g),c.b/Math.max(.05,h.b)),l};return Zl[t]=Object.assign({},a,{parquet:i(a.parquet,e.parquet[0],n.parquet[0]),wet:i(a.wet,e.tile[0],n.tile[0]),wall:i(a.wall,e.wall,"#ffffff"),bathWall:i(a.bathWall,e.tile[1],n.tile[1])})}function Lh(a,t,e){let n=am(),i=n.geos,s=lm(n.mats,t.look&&t.look.style),r=new yt,o=new yt,l=new Jl;r.add(o);let c=(g,p,b)=>new D(g,p,b),h=a.plans.walls(t),u=[],f=[],d=t.balcony,m=(g,p,b,v,M)=>{let T=Math.hypot(b-g,v-p);return Math.abs((M.x-g)*(v-p)-(M.y-p)*(b-g))/T<.02},_=t.rooms.map(g=>{let p=g.poly.length,b=g.poly.map((T,C)=>{let L=g.poly[(C+1)%p],N=Math.hypot(L.x-T.x,L.y-T.y),H=(L.x-T.x)/N,X=(L.y-T.y)/N,Q=-X,tt=H;return Cn(g.poly,(T.x+L.x)/2+Q*.05,(T.y+L.y)/2+tt*.05)||(Q=-Q,tt=-tt),{i:C,x:T.x,z:T.y,ex:L.x,ez:L.y,L:N,ux:H,uz:X,nx:Q,nz:tt,h:.06,doors:[],wins:[]}}).filter(T=>T.L>.02),v=(T,C)=>(C.x-T.x)*T.ux+(C.y-T.z)*T.uz;for(let T of b){for(let[C,L,N,H,,X]of h)if(m(T.x,T.z,T.ex,T.ez,{x:C,y:L})&&m(T.x,T.z,T.ex,T.ez,{x:N,y:H})){let Q=v(T,{x:C,y:L}),tt=v(T,{x:N,y:H});Math.min(T.L,Math.max(Q,tt))-Math.max(0,Math.min(Q,tt))>.05&&(T.h=Math.max(T.h,ql(a,X)))}for(let C of t.doors)if(m(T.x,T.z,T.ex,T.ez,C.a)&&m(T.x,T.z,T.ex,T.ez,C.b)){let L=v(T,C.a),N=v(T,C.b),H=Math.max(0,Math.min(L,N)),X=Math.min(T.L,Math.max(L,N));X-H>.2&&T.doors.push({a:H,b:X,open:!!C.open,entrance:!!C.entrance,d:C})}for(let C of t.windows){let L=v(T,C.a),N=v(T,C.b),H=Math.max(0,Math.min(L,N)),X=Math.min(T.L,Math.max(L,N));if(X-H<.05)continue;let Q=ot=>Math.abs((ot.x-T.x)*T.uz-(ot.y-T.z)*T.ux),tt={x:T.x+T.ux*(H+X)/2,y:T.z+T.uz*(H+X)/2},G=C.b.x-C.a.x,k=C.b.y-C.a.y,it=Math.max(0,Math.min(1,((tt.x-C.a.x)*G+(tt.y-C.a.y)*k)/(G*G+k*k||1)));if(!(Math.hypot(tt.x-C.a.x-G*it,tt.y-C.a.y-k*it)<=.3&&Math.max(Q(C.a),Q(C.b))<=.6))continue;let F=Math.hypot(G,k)||1,J=(T.ux*G+T.uz*k)/F,q=ot=>((T.x+T.ux*ot-C.a.x)*G+(T.z+T.uz*ot-C.a.y)*k)/F,Z=H,st=X;if(Math.abs(J)>.001){let ot=H+(0-q(H))/J,xt=H+(F-q(H))/J;Z=Math.max(H,Math.min(ot,xt)),st=Math.min(X,Math.max(ot,xt))}st-Z>.05&&T.wins.push({a:Z,b:st,door:C.door,lay:C})}}let M=/^(bath2?|wc)$/.test(g.key);return b.forEach((T,C)=>{T.wins.sort((N,H)=>N.a-H.a);let L=T.wins.map(N=>({...N}));T.wins.forEach((N,H)=>{N.leaf=N.door?[L[H].a,L[H].b]:null,N.frost=M,N.y0=M?1.1:N.door?.03:Ih,N.y1=M?2.1:Ch})}),{r:g,key:g.key,poly:g.poly,walls:b,wet:M,tiled:M||g.key==="kitchen"||g.key==="storage",items:[]}}),x=(g,p,b,v=!0)=>{let M=new Zs(new es(g.map(C=>new rt(C.x,v?-C.y:C.y))));M.rotateX(v?-Math.PI/2:Math.PI/2),M.translate(0,p,0);let T=new Ut(M,s[b]);return T.receiveShadow=!0,o.add(T),T};for(let g of _)x(g.poly,0,g.tiled?"wet":"parquet").name="floor";x(t.outline,-.16,"facade",!1),d&&(x(d.poly,-.01,"deck").name="floor",x(d.poly,-.16,"facade",!1));let y=x(t.outline,ve,"ceiling",!1);y.name="ceiling";let w=new Fe(1,1,1),R=[],A=(g,p,b,v,M,T,C,L=0)=>{let N=Math.hypot(b-g,v-p);N>.01&&C-T>.005&&R.push([(g+b)/2,(T+C)/2,(p+v)/2,N+L,C-T,M*2,-Math.atan2(v-p,b-g)])},E=_.flatMap(g=>g.walls.flatMap(p=>p.wins.map(b=>({w:p,v:b})))),S=[];for(let[g,p,b,v,,M]of h){let T=ql(a,M)-.004,C=Math.hypot(b-g,v-p),L=(b-g)/C,N=(v-p)/C,H=k=>[g+L*k,p+N*k],X=M!=="outer"?[]:t.windows.filter(k=>m(g,p,b,v,k.a)&&m(g,p,b,v,k.b)).map(k=>{let it=st=>(st.x-g)*L+(st.y-p)*N,F=it(k.a),J=it(k.b),q=E.find(st=>st.v.lay===k),Z=q?q.v.frost:!1;return{a:Math.max(0,Math.min(F,J)),b:Math.min(C,Math.max(F,J)),v:q?q.v:{y0:k.door?.03:Ih,y1:Ch,leaf:k.door?[0,0]:null,a:0,b:0},lay:k,wet:Z}}).filter(k=>k.b-k.a>.01),Q=M!=="outer"?[]:E.filter(({v:k})=>!X.some(it=>it.lay===k.lay)).filter(({w:k})=>m(g,p,b,v,{x:k.x,y:k.z})&&m(g,p,b,v,{x:k.ex,y:k.ez})).map(({w:k,v:it})=>{let F=Z=>(k.x+k.ux*Z-g)*L+(k.z+k.uz*Z-p)*N,J=F(it.a),q=F(it.b);return{a:Math.max(0,Math.min(J,q)),b:Math.min(C,Math.max(J,q)),v:it}}).filter(k=>k.b-k.a>.05).concat(X).sort((k,it)=>k.a-it.a);for(let k of Q){let it=k.lay||k.v.lay;S.push({i:it?t.windows.indexOf(it):-1,room:it?it.room:-1,ends:[H(k.a),H(k.b)]})}let tt=0,G=(k,it)=>{if(it-k<.01)return;let F=H(k),J=H(it),q=(k<.01?T:0)+(it>C-.01?T:0),Z=((it>C-.01?T:0)-(k<.01?T:0))/2;A(F[0]+L*Z,F[1]+N*Z,J[0]+L*Z,J[1]+N*Z,T,0,ve,q),u.push([...F,...J])};for(let{a:k,b:it,v:F}of Q){G(tt,k);let J=H(k),q=H(it);if(A(...J,...q,T,-.02,F.y0),A(...J,...q,T,F.y1,ve),F.leaf){let Z=k+Math.abs(F.leaf[0]-F.a),st=it-Math.abs(F.b-F.leaf[1]),ot=H(Math.min(Z,st)),xt=H(Math.max(Z,st));u.push([...J,...ot],[...xt,...q])}else u.push([...J,...q]);tt=it}G(tt,C)}for(let g of t.doors)g.open||A(g.a.x,g.a.y,g.b.x,g.b.y,ql(a,g.entrance?"party":"inner")-.004,Rn,ve);let I=new Ce(w,s.facade,Math.max(1,R.length)),P=new Ot;R.forEach(([g,p,b,v,M,T,C],L)=>{P.position.set(g,p,b),P.rotation.set(0,C,0),P.scale.set(v,M,T),P.updateMatrix(),I.setMatrixAt(L,P.matrix)}),I.castShadow=!0,I.receiveShadow=!0,I.name="walls",o.add(I);let z=[],V=new St("trim",0,0),j=(g,p,b,v)=>{let M=Math.cos(v),T=Math.sin(v),C=new Je,L=new Jt,N=new Jt().setFromAxisAngle(c(0,1,0),v);for(let H of g.parts)L.setFromEuler(C.set(H.rx,H.ry,H.rz)).premultiply(N),z.push({p:H,m:new ft().compose(c(p+H.x*M+H.z*T,H.y,b-H.x*T+H.z*M),L.clone(),c(H.w,H.h,H.d))})},Y=(g,p,b,v,M,T,C,L,N)=>V.add(g,"box",p,b,v,M,T,C,L,0,N,0);for(let g of _)for(let p of g.walls){let b=-Math.atan2(p.uz,p.ux),v={x:p.nx,z:p.nz},M=X=>[p.x+p.ux*X,p.z+p.uz*X],T=g.wet?"bathWall":"wall",C=(X,Q,tt,G,k=T)=>l.face(k,...M(X),...M(Q),tt,G,v,p.h),L=[...p.doors.map(X=>({a:X.a,b:X.b,y0:0,y1:X.open?ve:Rn,door:X})),...p.wins.map(X=>({a:X.a,b:X.b,y0:X.y0,y1:X.y1,win:X}))].sort((X,Q)=>X.a-Q.a),N=0,H=(X,Q)=>{if(Q-X<.03)return;let tt=M(X),G=M(Q);l.face("edge",...tt,...G,.004,.2,v,p.h+.004),g.wet||Y("satin",O.white,Q-X,.08,.016,(tt[0]+G[0])/2+v.x*(p.h+.008),.04,(tt[1]+G[1])/2+v.z*(p.h+.008),b)};for(let X of L){C(N,X.a,0,ve),H(N,X.a),C(X.a,X.b,0,X.y0),C(X.a,X.b,X.y1,ve),N=Math.max(N,X.b);let Q=M((X.a+X.b)/2),tt=X.b-X.a;if(X.door){{let G=g.wet?.6:g.r.area<8?.7:1.12,k=g.r.area<8?0:Math.max(0,(1.02-tt)/2);f.push({q:g,r:W(p,X.a-k,X.b+k,G)})}if(!X.door.open){for(let G of[X.a,X.b]){let k=M(G);Y("satin",O.white,.07,Rn+.06,.022,k[0]+v.x*(p.h+.011),(Rn+.06)/2,k[1]+v.z*(p.h+.011),b),Y("satin",O.white,.02,Rn,p.h*2,k[0],Rn/2,k[1],b)}Y("satin",O.white,tt+.07,.07,.022,Q[0]+v.x*(p.h+.011),Rn+.03,Q[1]+v.z*(p.h+.011),b)}}if(X.win){let G=X.win,k=G.y1-G.y0,it=-p.h*.35,F=(ot,xt)=>{let Zt=M(ot);return[Zt[0]+v.x*xt,Zt[1]+v.z*xt]},J=(ot,xt,Zt,se)=>{let pe=F(ot,it),ne=F(xt,it);l.face(G.frost?"frosted":"glass",...pe,...ne,Zt,se,v,0)};G.leaf?(J(G.a,G.leaf[0],G.y0,G.y1),J(G.leaf[1],G.b,G.y0,G.y1)):J(G.a,G.b,G.y0,G.y1);let q=(ot,xt,Zt,se=.055)=>{let pe=F(ot,it);Y("satin",O.dark,se,Zt-xt,.075,pe[0],(xt+Zt)/2,pe[1],b)},Z=(ot,xt,Zt,se=.055)=>{let pe=F((ot+xt)/2,it);Y("satin",O.dark,xt-ot,se,.075,pe[0],Zt,pe[1],b)},st=G.leaf?[G.a,G.leaf[0],G.leaf[1],G.b]:Array.from({length:Math.max(1,Math.round(tt/1.15))+1},(ot,xt,Zt)=>G.a+tt*xt/Math.max(1,Math.round(tt/1.15)));if(st.forEach((ot,xt)=>q(xt===0?ot+.028:xt===st.length-1?ot-.028:ot,G.y0,G.y1)),Z(G.a,G.b,G.y1-.028),G.leaf?(Z(G.a,G.leaf[0],G.y0+.028),Z(G.leaf[1],G.b,G.y0+.028)):Z(G.a,G.b,G.y0+.028),!G.leaf){let ot=F((G.a+G.b)/2,p.h/2+.03);Y("satin",O.white,tt,.03,p.h+.12,ot[0],G.y0-.005,ot[1],b)}for(let ot of[G.a,G.b]){let xt=M(ot);Y("satin",O.white,.012,k,p.h*1.3,xt[0]+v.x*p.h*.35,(G.y0+G.y1)/2,xt[1]+v.z*p.h*.35,b)}if(!G.frost&&g.key!=="kitchen"&&(tt>2||g.walls.reduce((ot,xt)=>ot+xt.wins.length,0)<3)){let ot=Math.min(.42,tt*.16),xt=F(G.a+ot/2+.01,p.h+.075),Zt=F(G.b-ot/2-.01,p.h+.075),se=F((G.a+G.b)/2,p.h+.075),pe=Math.atan2(v.x,v.z);for(let ne of[xt,Zt])V.add("drape","drape",O.linen,ot,2.56,.07,ne[0],1.31,ne[1],0,pe,0);Y("metal",O.dark,tt+.1,.022,.022,se[0],2.6,se[1],b)}}}C(N,p.L,0,ve),H(N,p.L)}for(let[g,p,b,v,M]of a.plans.shafts?a.plans.shafts(t):[]){let T=_.find(C=>C.r.i===g);T&&(Y("matte",T.wet?"#e9e6df":O.white,v-p,ve,M-b,(p+v)/2,ve/2,(b+M)/2,0),f.push({q:T,r:[[p,b],[v,b],[v,M],[p,M]]}))}function W(g,p,b,v){let M=[g.x+g.ux*p,g.z+g.uz*p],T=[g.x+g.ux*b,g.z+g.uz*b];return[M,T,[T[0]+g.nx*v,T[1]+g.nz*v],[M[0]+g.nx*v,M[1]+g.nz*v]]}let U=t.doors.find(g=>g.entrance);if(U){let g=Math.hypot(U.b.x-U.a.x,U.b.y-U.a.y),p=-Math.atan2(U.b.y-U.a.y,U.b.x-U.a.x),b=(U.a.x+U.b.x)/2,v=(U.a.y+U.b.y)/2,M=Math.cos(p),T=-Math.sin(p),C=_.flatMap(L=>L.walls).find(L=>L.doors.some(N=>N.entrance));if(Y("wood",O.walnut,g-.03,Rn-.02,.07,b,Rn/2,v,p),u.push([U.a.x,U.a.y,U.b.x,U.b.y]),C){for(let N of[.55,1.5])Y("wood","#7a5334",g-.3,.72,.012,b+C.nx*.04,N,v+C.nz*.04,p);Y("metal",O.steel,.13,.022,.05,b+M*(g/2-.13)+C.nx*.07,1.02,v+T*(g/2-.13)+C.nz*.07,p),Y("metal",O.steel,.05,.2,.012,b+M*(g/2-.1)+C.nx*.042,1.04,v+T*(g/2-.1)+C.nz*.042,p),Y("rug","#8d7a63",.75,.014,.48,b+C.nx*(C.h+.36),.009,v+C.nz*(C.h+.36),p)}}d&&d.poly.forEach((g,p)=>{let b=d.poly[(p+1)%d.poly.length];if(t.outline.some((L,N)=>{let H=t.outline[(N+1)%t.outline.length];return m(L.x,L.y,H.x,H.y,g)&&m(L.x,L.y,H.x,H.y,b)}))return;let v=Math.hypot(b.x-g.x,b.y-g.y),M=-Math.atan2(b.y-g.y,b.x-g.x),T=(g.x+b.x)/2,C=(g.y+b.y)/2;Y("pane","#bcd8dc",v,1,.02,T,.52,C,M),Y("satin",O.dark,v+.05,.05,.06,T,1.06,C,M),u.push([g.x,g.y,b.x,b.y])});let B=[],$=(g,p,b,v,M)=>{let T=g.x+g.ux*p+g.nx*b,C=g.z+g.uz*p+g.nz*b,L=v/2;return[[T-g.ux*L,C-g.uz*L],[T+g.ux*L,C+g.uz*L],[T+g.ux*L+g.nx*M,C+g.uz*L+g.nz*M],[T-g.ux*L+g.nx*M,C-g.uz*L+g.nz*M]]},K=(g,p)=>{let b=(g[0][0]+g[2][0])/2,v=(g[0][1]+g[2][1])/2;return g.map(([M,T])=>{let C=Math.hypot(M-b,T-v)||1;return[M-(M-b)/C*p,T-(T-v)/C*p]})};function lt(g,p,b,v){return!p.every(([M,T])=>Cn(g.poly,M,T))||g.walls.some(M=>M!==b&&(Ph(K(p,.005),M.x,M.z,M.ex,M.ez)||p.some(([T,C])=>zo(T,C,M.x,M.z,M.ex,M.ez)<M.h+.01)))||!v.mat&&f.some(M=>M.q===g&&us(M.r,p)>.01)?!1:!B.some(M=>M.q===g&&!(M.low&&v.over)&&us(M.rect,p)>(v.gap?-v.gap:.005))}let ut=(g,p)=>p.every(([b,v])=>Cn(g.poly,b,v))&&!g.walls.some(b=>Ph(K(p,.01),b.x,b.z,b.ex,b.ez))&&!B.some(b=>b.q===g&&!b.low&&!b.hung&&us(b.rect,p)>.05);function ct(g,p,b,v,M){let T=Math.atan2(p.nx,p.nz),C=p.x+p.ux*b+p.nx*v,L=p.z+p.uz*b+p.nz*v,N={o:M.o,q:g,rect:$(p,b,v,M.w,M.d),hung:!!M.hung,low:!!M.low,tall:!!M.tall,it:M,w:p,t:b,off:v,x:C,z:L,ry:T};return B.push(N),j(M,C,L,T),!N.hung&&!M.low&&z.push({p:{mat:"blob",geo:"flat",color:"#ffffff"},m:new ft().compose(c(C+p.nx*(M.d/2),.016,L+p.nz*(M.d/2)),new Jt().setFromAxisAngle(c(0,1,0),T),c(M.w+.3,1,M.d+.3))}),N}function nt(g,p,b,v={}){for(let M of b){let T=p(M),C=null;for(let L of g.walls){if(L.L<T.w+.1||v.wall&&!v.wall(L))continue;let N=[...L.doors.map(Q=>[Q.a-.08,Q.b+.08]),...L.wins.filter(Q=>!(v.glass&&!Q.leaf)).map(Q=>[Q.a-.02,Q.b+.02])],H=v.glass&&L.wins.length,X=Math.max(1,Math.ceil((L.L-T.w)/.1));for(let Q=0;Q<=X;Q++){let tt=T.w/2+(L.L-T.w)*Q/X,G=tt-T.w/2,k=tt+T.w/2;if(N.some(([q,Z])=>G<Z-1e-6&&k>q+1e-6))continue;let it=L.h+(H?.2:T.hung?0:.018),F=$(L,tt,it,T.w,T.d);if(!lt(g,F,L,T.hung?{mat:!0,...v}:v)||v.front&&!ut(g,$(L,tt,it+T.d,T.w*.8,v.front)))continue;let J=(v.score?v.score(L,tt,T):0)-(H?3:0);(!C||J>C.v)&&(C={v:J,w:L,t:tt,off:it})}}if(C)return ct(g,C.w,C.t,C.off,T)}return null}let kt=(g,p,b)=>Math.max(p-b.w/2,g.L-p-b.w/2),Tt=(g,p)=>-Math.abs(p-g.L/2),It=(g,p,b)=>-Math.min(p-b.w/2,g.L-p-b.w/2),Gt=g=>{let p=0,b=0;for(let M of g.walls)for(let T of M.wins)p+=M.nx*(T.b-T.a),b+=M.nz*(T.b-T.a);let v=Math.hypot(p,b);return v?[p/v,b/v]:null},Vt=(g,p,b)=>Array.from({length:Math.max(1,Math.round((g-p)/b)+1)},(v,M)=>+(g-M*b).toFixed(2)),He=g=>p=>p.nx*g.w.nx+p.nz*g.w.nz<-.9,At=0,de=(g,p)=>{if(!g)return;let b=at.picture(p,At++),v=$(g.w,g.t,g.w.h,b.w,b.d);g.w.wins.length||(B.push({o:b.o,q:g.q,rect:v,hung:!0,it:b,w:g.w,t:g.t,off:g.w.h,x:v[0][0],z:v[0][1],over:g}),j(b,g.w.x+g.w.ux*g.t+g.w.nx*g.w.h,g.w.z+g.w.uz*g.t+g.w.nz*g.w.h,Math.atan2(g.w.nx,g.w.nz)))};function Ge(g){let p=Gt(g),b=M=>p?1-Math.abs(M.nx*p[0]+M.nz*p[1]):0,v=null;for(let M of[2.3,2,1.7]){let T=null,C=at.sofa(M);for(let L of g.walls)if(!(L.wins.length||L.L<M+.1))for(let N=M/2;N<=L.L-M/2+1e-6;N+=.2){if(L.doors.some(k=>N-M/2<k.b+.08&&N+M/2>k.a-.08))continue;let H=$(L,N,L.h+.018,M,.95);if(!lt(g,H,L,{}))continue;let X=L.x+L.ux*N,Q=L.z+L.uz*N,tt=0;for(let k of g.walls){if(k.nx*L.nx+k.nz*L.nz>-.9||k.wins.length)continue;let it=(X-k.x)*k.ux+(Q-k.z)*k.uz,F=Math.abs((X-k.x)*k.nx+(Q-k.z)*k.nz);it>.7&&it<k.L-.7&&F>2.2&&!k.doors.some(J=>it>J.a-.6&&it<J.b+.6)&&(tt=Math.max(tt,F<5?3:2))}let G=tt+b(L)+Tt(L,N)*.25;(!T||G>T.v)&&(T={v:G,w:L,t:N})}if(T){v=ct(g,T.w,T.t,T.w.h+.018,C);break}}if(v||(v=nt(g,at.sofa,[2,1.6],{glass:!0,score:Tt})),v){let M=v.w.x+v.w.ux*v.t,T=v.w.z+v.w.uz*v.t,C=at.coffee(),L=$(v.w,v.t,v.off+.98,C.w,C.d);lt(g,L,v.w,{mat:!0})&&ct(g,v.w,v.t,v.off+.98,C),nt(g,at.tv,[2,1.6,1.3],{wall:He(v),score:(N,H)=>-Math.abs((M-N.x)*N.ux+(T-N.z)*N.uz-H)})||nt(g,at.tv,[1.6,1.3,1],{score:Tt})||nt(g,at.tv,[1.3,1],{glass:!0,score:(N,H)=>-Math.abs(Math.hypot(N.x+N.ux*H-v.x,N.z+N.uz*H-v.z)-2.6)}),de(v,.95)}for(let M=0;M<(g.r.area>35?3:1);M++)nt(g,at.shelf,[1.2,.9],{gap:.1,score:It});nt(g,at.plant,[0],{glass:!0,score:(M,T,C)=>It(M,T,C)+(M.wins.length?3.5:0)}),nt(g,at.floorlamp,[0],{glass:!0,score:(M,T,C)=>v?-Math.hypot(M.x+M.ux*T-v.x,M.z+M.uz*T-v.z):It(M,T,C)}),g.r.area>24&&Pi(g,null,[[4,1.5]]),g.r.area>20&&nt(g,at.armchair,[0],{glass:!0,gap:.1,score:(M,T)=>v?-Math.hypot(M.x+M.ux*T-v.x,M.z+M.uz*T-v.z):0})}function jn(g,p){let b=Gt(g),v=nt(g,([M,T])=>at.bed(M,T),p?[[1.6,2.6],[1.6,1.72],[1.4,2.3],[1.4,1.52],[.9,1.5],[.9,1.02]]:[[1.4,2.3],[1.4,1.52],[.9,1.5],[.9,1.02]],{score:(M,T)=>(b?1.4*(1-Math.abs(M.nx*b[0]+M.nz*b[1])):0)+Tt(M,T)*.3})||nt(g,([M,T])=>at.bed(M,T),[[1.4,1.52],[.9,1.02]],{glass:!0,score:Tt});if(nt(g,M=>at.wardrobe(M),Vt(g.r.area>14?2.4:1.8,.9,.3),{gap:.04,front:.5,score:(M,T,C)=>It(M,T,C)+(v&&M===v.w?-1.5:0)+(b?-.6*Math.max(0,M.nx*b[0]+M.nz*b[1]):0)}),de(v,.8),!_.some(M=>M.key==="living")&&g.r.area>18){let M=nt(g,at.sofa,[2,1.7],{gap:.3,score:Tt});M&&de(M,.8),nt(g,at.tv,[1.6,1.3],{gap:.1,score:Tt})}else g.r.area>12&&nt(g,M=>at.desk(M),[1.2,1],{glass:!0,gap:.08,score:M=>M.wins.length?3.2:0});nt(g,at.plant,[0],{glass:!0,gap:.05,score:(M,T,C)=>It(M,T,C)+(M.wins.length?3.5:0)})}function Pi(g,p,b){let v=null;for(let[M,T]of b){let C=at.table(M,T);for(let L of g.walls.filter(N=>N.L>.6))for(let N=C.w/2;N<L.L;N+=.2)for(let H=L.h+.12;H<5;H+=.2){let X=$(L,N,H,C.w,C.d);if(!lt(g,X,L,{gap:.1}))continue;if(p){let k=$(p.w,p.t,p.off,p.it.w,p.it.d+.7);if(us(k,X)>.02)continue}let Q=(X[0][0]+X[2][0])/2,tt=(X[0][1]+X[2][1])/2,G=Math.min(2,...g.walls.map(k=>zo(Q,tt,k.x,k.z,k.ex,k.ez)-k.h))+(p&&L===p.w?.1:0)+(p?0:-.5*Math.max(0,2.6-Math.min(9,...B.filter(k=>k.q===g&&!k.hung).map(k=>Math.hypot(k.x-Q,k.z-tt)))));(!v||G>v.v)&&(v={v:G,u:L,t:N,o:H,it:C})}if(v)break}v&&ct(g,v.u,v.t,v.o,v.it)}function Qn(g){let p=Vt(3.6,1.8,.3).concat(1.5,1.2).find(M=>{let T=B.length,C=z.length,L=nt(g,at.kitchen,[[M,!1]]);return B.length=T,z.length=C,L}),b=g.walls.flatMap(M=>M.wins.map(T=>[M.x+M.ux*(T.a+T.b)/2,M.z+M.uz*(T.a+T.b)/2])),v=null;if(p){let M=[B.length,z.length],T={score:(X,Q,tt)=>It(X,Q,tt)*.5+X.L*.05},C=X=>{let Q=X.ry,tt=X.x+X.it.fridge*Math.cos(Q),G=X.z-X.it.fridge*Math.sin(Q);return b.length?Math.min(...b.map(([k,it])=>Math.hypot(k-tt,it-G))):0},L=nt(g,at.kitchen,[[p,!1]],T),N=C(L);B.length=M[0],z.length=M[1];let H=nt(g,at.kitchen,[[p,!0]],T);C(H)>=N?v=H:(B.length=M[0],z.length=M[1],v=nt(g,at.kitchen,[[p,!1]],T))}if(v){let M=v.it.splash,T=Math.cos(v.ry),C=Math.sin(v.ry),L=N=>[v.x+N*T-v.w.nx*.015,v.z-N*C-v.w.nz*.015];l.face("splash",...L(M[0]),...L(M[1]),.9,1.46,{x:v.w.nx,z:v.w.nz},.004)}Pi(g,v,[[4,1.5],[4,.95],[2,.8]]),nt(g,at.plant,[0],{glass:!0,wall:M=>M.wins.length,gap:.05,score:(M,T,C)=>It(M,T,C)+(M.wins.length?3.5:0)})}function zt(g){let p=()=>nt(g,at.toilet,[0],{gap:.1,front:.4,score:It})||nt(g,at.toilet,[0],{front:.3,score:It}),b=()=>nt(g,at.sink,g.r.area>4?[.9,.75,.6,.5]:[.6,.5],{gap:.04,front:.4,score:Tt})||nt(g,at.sink,[.5],{front:.3,score:It}),v=(g.key==="wc"?[]:[...g.r.area>3?[1.7,1.6,1.5].map(C=>()=>nt(g,at.tub,[C],{score:It})):[],()=>nt(g,at.shower,[.9],{score:It}),()=>nt(g,at.shower,[.8],{score:It})]).concat(()=>!0),M=B.length,T=z.length;for(let C of v){if(C()&&p()&&b())break;C!==v[v.length-1]&&(B.length=M,z.length=T)}g.r.area>4.5&&nt(g,at.washer,[0],{gap:.03,score:It}),nt(g,at.towels,[0],{score:Tt})}function Li(g){let p=nt(g,v=>at.wardrobe(v,!0),Vt(2.1,.9,.3),{front:.7,score:(v,M,T)=>It(v,M,T)+v.L*.05})||nt(g,v=>at.wardrobe(v,!0),[1.2,.9],{front:.5,score:It}),b=nt(g,at.bench,[1,.8],{gap:.05,front:.55,score:(v,M)=>p?-.2*Math.hypot(v.x+v.ux*M-p.x,v.z+v.uz*M-p.z):0})||nt(g,at.hooks,[.8,.5,.36],{gap:.03,score:Tt});nt(g,at.hallmirror,[.55,.4,.3],{gap:.04,score:(v,M)=>b?-Math.hypot(v.x+v.ux*M-b.x,v.z+v.uz*M-b.z):Tt(v,M)})}function Ln(){let g={kitchen:p=>at.kitchen([p.w,p.fridgeX>0]),dining:p=>at.table(Math.max(p.w,p.d)>1?4:2,Math.max(p.w,p.d)>1?Math.max(.85,Math.min(p.w,1.6)):.85),bed:p=>at.bed(p.w,p.w),wardrobe:p=>at.wardrobe(p.w),tub:p=>at.tub(p.w),shower:p=>at.shower(Math.min(1,Math.max(.8,p.w))),toilet:()=>at.toilet(),sink:p=>p.decor?new St("sink",p.w,p.d).box("gloss",O.white,p.w,.1,p.d,0,.87,p.d/2,"soft").box("metal","#9aa0a3",.03,.16,.03,0,.97,.05):at.sink(Math.max(.5,p.w)),washer:()=>at.washer(),sofa:p=>at.sofa(p.w),coffee:p=>{let b=new St("coffee",p.w,p.d);return b.low=!0,b.box("wood",O.oak,p.w,.04,p.d,0,.38,p.d/2).box("matte",O.dark,p.w-.1,.36,p.d-.1,0,.02,p.d/2)},tv:p=>at.tv(p.w),shelves:p=>at.shelf(p.w),chaise:p=>new St("chaise",p.w,p.d).box("fabric",O.sea,p.w,.4,p.d-.02,0,0,p.d/2,"soft").box("fabric","#5f7c89",p.w-.06,.12,p.d-.08,0,.4,p.d/2,"soft"),desk:p=>{let b=new St("desk",p.w,p.d).box("wood",O.oak,p.w,.035,p.d-.02,0,.72,p.d/2);for(let v of[-1,1])b.box("metal",O.dark,.04,.72,p.d-.06,v*(p.w/2-.04),0,p.d/2);return b},nightstand:p=>new St("nightstand",p.w,p.d).box("wood",O.walnut,p.w,.5,p.d-.02,0,0,p.d/2),bench:p=>new St("bench",p.w,p.d).box("wood",O.oak,p.w,.45,p.d-.02,0,0,p.d/2),rug:p=>{let b=new St("rug",p.w,p.d);return b.low=!0,b.box("rug","#d9c3a4",p.w,.012,p.d,0,0,p.d/2)}};for(let p of e){let b=_.find(N=>N.r.i===p.room),v=g[p.type];if(!b||!v)continue;let M=v(p),T=/^(dining|coffee|rug)$/.test(p.type)?M.d/2:p.d/2,C=p.c.x-p.n.x*T,L=p.c.y-p.n.y*T;ct(b,{x:C,z:L,nx:p.n.x,nz:p.n.y,ux:p.n.y,uz:-p.n.x,h:0,L:M.w,wins:[],doors:[]},0,0,M)}}if(e&&e.length)Ln();else{let g=!0;for(let p of _)if(p.key==="living")Ge(p);else if(/^bedroom/.test(p.key))jn(p,g),g=!1;else if(p.key==="kitchen")Qn(p);else if(p.wet)zt(p);else if(p.key==="hall")Li(p);else if(p.key==="storage")nt(p,at.washer,[0],{gap:.03,score:It}),nt(p,at.shelf,[1.2,.9,.7],{score:Tt});else if(p.key==="dressing"){for(let b=0;b<2;b++)nt(p,v=>at.wardrobe(v),Vt(2.4,.9,.3),{gap:.04,score:v=>v.L});nt(p,at.pouf,[0],{gap:.1,score:Tt}),B.some(b=>b.q===p)||nt(p,at.shelf,[.9,.7],{score:Tt})||nt(p,at.hooks,[.8,.5],{score:Tt})}}if(d){let g=d,p=g.poly,b=(M,T)=>Math.min(...p.map((C,L)=>{let N=p[(L+1)%p.length];return zo(M,T,C.x,C.y,N.x,N.y)})),v=null;for(let M of[0,Math.PI/2]){let T=Math.cos(M),C=Math.sin(M);for(let L=1;L<24;L++)for(let N=1;N<16;N++){let H=g.x+g.w*L/24,X=g.y+g.h*N/16,Q=H-.31*C,tt=X-.31*T,G=(F,J)=>[Q+F*T+J*C,tt-F*C+J*T],k=[G(-.75,0),G(.75,0),G(.75,.62),G(-.75,.62)];if(!k.concat([G(-.4,0),G(0,0),G(.4,0),G(-.4,.62),G(0,.62),G(.4,.62)]).every(([F,J])=>Cn(p,F,J)&&b(F,J)>.06))continue;let it=Math.min(.25,...k.map(([F,J])=>b(F,J)))-Math.abs(H-g.x-g.w/2)*.02-Math.abs(X-g.y-g.h/2)*.01;(!v||it>v.score+1e-6)&&(v={score:it,ox:Q,oz:tt,turn:M,rect:k})}}if(v){let M=at.outdoor();j(M,v.ox,v.oz,v.turn),B.push({o:M.o,q:null,rect:v.rect,it:M,x:v.ox,z:v.oz,ry:v.turn})}}let Dn=_.map(g=>{let p=[g.r.label.x,g.r.label.y,-1],b=g.poly.map(M=>M.x),v=g.poly.map(M=>M.y);for(let M=1;M<10;M++)for(let T=1;T<10;T++){let C=Math.min(...b)+(Math.max(...b)-Math.min(...b))*M/10,L=Math.min(...v)+(Math.max(...v)-Math.min(...v))*T/10;if(!Cn(g.poly,C,L))continue;let N=Math.min(...g.walls.map(H=>zo(C,L,H.x,H.z,H.ex,H.ez)));N>p[2]+.02&&(p=[C,L,N])}return{key:g.key,i:g.r.i,x:p[0],z:p[1],free:p[2]}}),Nn=new St("lamps",0,0);for(let g of Dn)/^(living|bedroom|kitchen)/.test(g.key)?Nn.add("metal","cyl",O.dark,.1,.03,.1,g.x,ve-.015,g.z).add("metal","cyl",O.dark,.008,.26,.008,g.x,ve-.15,g.z).add("glow","cone","#ffe9c4",.46,.17,.46,g.x,ve-.33,g.z):Nn.add("glow","cyl","#fff0d4",.34,.05,.34,g.x,ve-.03,g.z).add("metal","cyl",O.steel,.38,.02,.38,g.x,ve-.012,g.z);j(V,0,0,0),l.build(s,o,g=>g==="wall"||g==="bathWall");let Un=new yt;Un.name="furniture",o.add(Un);let tn=new yt;tn.name="lamps",o.add(tn);let zn=new pt,ti={blob:1,pane:1,glow:1,mirror:1,rug:1},Te=(g,p)=>{let b=new Map;for(let v of g){let M=v.p.mat+"|"+v.p.geo;b.has(M)||b.set(M,[]),b.get(M).push(v)}for(let[v,M]of b){let[T,C]=v.split("|"),L=new Ce(i[C],s[T],M.length);M.forEach((N,H)=>{L.setMatrixAt(H,N.m),L.setColorAt(H,zn.set(N.p.color))}),L.castShadow=!ti[T],L.receiveShadow=T!=="glow"&&T!=="blob"&&T!=="mirror",L.name=v,T==="blob"&&(L.renderOrder=1),T==="pane"&&(L.renderOrder=4),L.frustumCulled=!1,p.add(L)}};Te(z,Un);let We=z.length;z.length=0,j(Nn,0,0,0),Te(z,tn);let gs=B.map(g=>{let p=1e9,b=-1e9,v=1e9,M=-1e9,T=1e9,C=-1e9,L=c(0,0,0),N=new Jt,H=new Je;for(let F of g.it.parts){N.setFromEuler(H.set(F.rx,F.ry,F.rz));for(let J=0;J<8;J++){let q=F.geo==="ball"?.62:1;L.set((J&1?.5:-.5)*F.w*q,(J&2?.5:-.5)*F.h*q,(J&4?.5:-.5)*F.d*q).applyQuaternion(N),p=Math.min(p,F.x+L.x),b=Math.max(b,F.x+L.x),v=Math.min(v,F.z+L.z),M=Math.max(M,F.z+L.z),T=Math.min(T,F.y+L.y),C=Math.max(C,F.y+L.y)}}let X=g.ry==null?Math.atan2(g.w.nx,g.w.nz):g.ry,Q=g.over?g.w.x+g.w.ux*g.t+g.w.nx*g.off:g.x,tt=g.over?g.w.z+g.w.uz*g.t+g.w.nz*g.off:g.z,G=Math.cos(X),k=Math.sin(X),it=(F,J)=>[Q+F*G+J*k,tt-F*k+J*G];return{o:g.o,room:g.q?g.q.r.i:-1,key:g.q?g.q.key:"balcony",rect:[it(p,v),it(b,v),it(b,M),it(p,M)],y0:T,y1:C,back:v,hung:g.hung,low:g.low,tall:!!g.it.tall}}),ei=t.rooms.map(g=>({i:g.i,key:g.key,area:g.area,cx:g.label.x,cy:g.label.y}));return d&&ei.push({i:t.rooms.length,key:d.kind==="terrace"?"terrace":d.kind==="loggia"?"loggia":"balcony",area:d.area,cx:d.x+d.w/2,cy:d.y+d.h/2}),{openings:S,group:r,inner:o,rooms:ei,geo:_,walls:u,items:gs,spots:Dn,parts:We,windows:_.flatMap(g=>g.walls.flatMap(p=>p.wins.map(b=>({room:g.r.i,key:g.key,wall:+p.L.toFixed(2),width:+(b.b-b.a).toFixed(2),y0:b.y0,y1:b.y1,frosted:!!b.frost,x:p.x+p.ux*(b.a+b.b)/2,z:p.z+p.uz*(b.a+b.b)/2,nx:-p.nx,nz:-p.nz,ends:[[p.x+p.ux*b.a,p.z+p.uz*b.a],[p.x+p.ux*b.b,p.z+p.uz*b.b]]})))),setCeiling(g){y.visible=tn.visible=g},dispose(){r.traverse(g=>{g.isInstancedMesh?(g.dispose(),g.geometry===w&&w.dispose()):g.geometry&&g.geometry.dispose()})}}}var Ti=a=>Array.isArray(a)?{x:+a[0],y:+a[1]}:{x:+a.x,y:+a.y},Et=(a,t)=>({x:a.x-t.x,y:a.y-t.y}),dt=(a,t)=>({x:a.x+t.x,y:a.y+t.y}),ht=(a,t)=>({x:a.x*t,y:a.y*t}),Yt=(a,t)=>a.x*t.x+a.y*t.y,Jn=a=>Math.hypot(a.x,a.y),ur=(a,t)=>Math.hypot(a.x-t.x,a.y-t.y),In=a=>{let t=Jn(a);return t<1e-6?{x:0,y:0}:{x:a.x/t,y:a.y/t}},fr=(a,t)=>{let e=Math.cos(t),n=Math.sin(t);return{x:a.x*e-a.y*n,y:a.x*n+a.y*e}},Ai=a=>a.map((t,e)=>[t,a[(e+1)%a.length]]),ee=(a,t=3)=>Math.round(a*10**t)/10**t;function Dh(a){let t=a.flat(),e=t.map(i=>i.x),n=t.map(i=>i.y);return{x0:Math.min(...e),y0:Math.min(...n),x1:Math.max(...e),y1:Math.max(...n)}}function je(a,t){let e=!1;for(let n=0,i=a.length-1;n<a.length;i=n++){let s=a[n],r=a[i];s.y>t.y!=r.y>t.y&&t.x<(r.x-s.x)*(t.y-s.y)/(r.y-s.y)+s.x&&(e=!e)}return e}function fs(a,t,e){let n=Et(e,t),i=Yt(n,n),s=i<1e-6?0:Math.max(0,Math.min(1,Yt(Et(a,t),n)/i));return ur(a,dt(t,ht(n,s)))}function Oo(a,t,e){return(t.x-a.x)*(e.y-a.y)-(t.y-a.y)*(e.x-a.x)}function cm(a,t,e,n){let i=Oo(e,n,a),s=Oo(e,n,t),r=Oo(a,t,e),o=Oo(a,t,n);return(i>1e-6&&s<-1e-6||i<-1e-6&&s>1e-6)&&(r>1e-6&&o<-1e-6||r<-1e-6&&o>1e-6)}function hm(a,t,e,n){return cm(a,t,e,n)?0:Math.min(fs(a,e,n),fs(t,e,n),fs(e,a,t),fs(n,a,t))}function $l(a,t,e){return je(a,t)||je(a,e)?0:Math.min(...Ai(a).map(([n,i])=>hm(n,i,t,e)))}function fn(a,t,e=.005){for(let n of[a,t])for(let[i,s]of Ai(n)){let r=In({x:-(s.y-i.y),y:s.x-i.x}),o=a.map(c=>Yt(c,r)),l=t.map(c=>Yt(c,r));if(Math.max(...o)<=Math.min(...l)+e||Math.max(...l)<=Math.min(...o)+e)return!1}return!0}function dr(a,t,e,n,i=.002){let s=Et(t,a),r=Jn(s);if(r<1e-6)return null;let o=ht(s,1/r),l=f=>Math.abs((f.x-a.x)*o.y-(f.y-a.y)*o.x);if(l(e)>i||l(n)>i)return null;let c=f=>Yt(Et(f,a),o),h=Math.max(0,Math.min(c(e),c(n))),u=Math.min(r,Math.max(c(e),c(n)));return u-h<.05?null:{a:dt(a,ht(o,h)),b:dt(a,ht(o,u)),t0:h,t1:u}}function Bt(a,t,e,n){return[[-t/2,-e/2],[t/2,-e/2],[t/2,e/2],[-t/2,e/2]].map(([i,s])=>dt(a,fr({x:i,y:s},n)))}function Fo(a,t,e){let n=In(Et(e,t)),i={x:-n.y,y:n.x},s=ht(dt(t,e),.5);return je(a,dt(s,ht(i,.05)))?i:ht(i,-1)}var ko={outer:.2,party:.1,inner:.06},um=.03;function fm(a,t){return Ai(a.poly).map(([e,n])=>{let i=Fo(a.poly,e,n),s=In(Et(n,e)),r={x:-s.y,y:s.x},[o,l]=Yt(r,i)>0?[e,n]:[n,e],c=In(Et(l,o)),h=t.facade.some(([m,_])=>dr(m,_,o,l)),u=h||Ai(t.outline).some(([m,_])=>dr(m,_,o,l)),f=t.windows.filter(m=>m.room===a.i&&dr(o,l,m.a,m.b)).map(m=>({t0:Math.min(Yt(Et(m.a,o),c),Yt(Et(m.b,o),c)),t1:Math.max(Yt(Et(m.a,o),c),Yt(Et(m.b,o),c))})),d=t.doors.filter(m=>m.rooms.includes(a.i)&&dr(o,l,m.a,m.b)).map(m=>({t0:Math.min(Yt(Et(m.a,o),c),Yt(Et(m.b,o),c)),t1:Math.max(Yt(Et(m.a,o),c),Yt(Et(m.b,o),c))}));return{p:o,q:l,u:c,n:{x:-c.y,y:c.x},L:Jn(Et(l,o)),ht:ko[h?"outer":u?"party":"inner"],facade:h,windows:f,doors:d}})}function dm(a,t){let e=[],n=[];return a.doors.forEach(i=>{if(!i.rooms.includes(t.i))return;let s=In(Et(i.b,i.a)),r=Jn(Et(i.b,i.a)),o=ht(dt(i.a,i.b),.5),l=Fo(t.poly,i.a,i.b),c=i.open?.9:i.into===t.i?r+.15:t.area<2?.35:t.area<4.5?.5:.8;e.push(Bt(dt(o,ht(l,c/2)),r+.1,c,Math.atan2(s.y,s.x)))}),a.windows.forEach(i=>{if(i.room!==t.i)return;let s=In(Et(i.b,i.a)),r=Jn(Et(i.b,i.a)),o=ht(dt(i.a,i.b),.5),l=Fo(t.poly,i.a,i.b),c=i.door?.9:.4;(i.door?e:n).push(Bt(dt(o,ht(l,c/2)),r,c,Math.atan2(s.y,s.x)))}),(a.shafts||[]).forEach(i=>{i.room===t.i&&e.push(i.poly)}),{doorZones:e,windowZones:n}}function pm(a,t,e){let n=fm(t,a),{doorZones:i,windowZones:s}=dm(a,t),r=[],o=(w,R,A,E)=>{if(!w.every(S=>je(t.poly,S)))return!1;for(let S of n)if($l(w,S.p,S.q)<S.ht+.01)return!1;if(i.some(S=>fn(w,S))||R&&s.some(S=>fn(w,S)))return!1;for(let S of r)if(!S.decor&&(fn(w,S.poly)||!A&&S.zone&&S!==E&&fn(w,S.zone)))return!1;if(A){if(!A.every(S=>je(t.poly,S)))return!1;for(let S of n)if($l(A,S.p,S.q)<S.ht-.02)return!1;if(r.some(S=>!S.decor&&fn(A,S.poly)))return!1}return!0},l=(w,R,A,E)=>({c:dt(dt(w.p,ht(w.u,R)),ht(w.n,w.ht+um+E/2)),a:Math.atan2(w.u.y,w.u.x)}),c=(w,R,A)=>{let E=R/2+.03,S=w.L-R/2-.03,I=[];if(S<E)return I;for(let z=E;z<=S+1e-9;z+=.05)I.push(z);I[I.length-1]<S-1e-6&&I.push(S);let P=A==="end"?z=>Math.min(z-E,S-z):typeof A=="number"?z=>Math.abs(z-A):z=>Math.abs(z-w.L/2);return I.sort((z,V)=>P(z)-P(V))};function h(w,R,A,E,S,I={}){let P=Bt(R,A,E,S),z={type:w,room:t.i,c:R,w:A,d:E,a:S,poly:P,tall:!!I.tall,zone:I.zone||null,decor:!!I.decor,parts:I.parts};return r.push(z),e.push(z),z}function u(w,R,A,E={}){for(let[S,I]of R)for(let P of A)for(let z of c(P,S,E.prefer)){let{c:V,a:j}=l(P,z,S,I),Y=Bt(V,S,I,j),W=E.clear?E.clear(V,S,I,j,P):null;if(o(Y,E.tall,W))return Object.assign(h(w,V,S,I,j,{tall:E.tall,zone:W,parts:E.parts&&E.parts(S,P,z)}),{wall:P,t:z})}return null}function f(w,R){let A=w.map(([P,z,V,j,Y])=>R.flatMap(W=>{let U=[ko.inner,ko.party,ko.outer].map($=>$+.012+z/2);return c(W,z,"end").concat(U,U.map($=>W.L-$)).filter($=>$>=z/2&&$<=W.L-z/2).sort(($,K)=>Math.min($,W.L-$)-Math.min(K,W.L-K)).map($=>{let K=dt(dt(W.p,ht(W.u,$)),ht(W.n,W.ht+.012+V/2)),lt=Math.atan2(W.u.y,W.u.x),ut=Bt(dt(K,ht(W.n,j/2)),z,V+j,lt);return{type:P,c:K,w:z,d:V,a:lt,poly:Bt(K,z,V,lt),zone:ut,tall:Y,W,t:$}}).filter($=>o($.poly,Y,$.zone))})),E=[],S=6e4,I=P=>{if(P===w.length)return!0;for(let z of A[P]){if(!S--)return!1;if(!E.some(V=>fn(V.poly,z.poly)||fn(V.poly,z.zone)||fn(V.zone,z.poly))){if(E.push(z),I(P+1))return!0;E.pop()}}return!1};return I(0)?E.map(P=>Object.assign(h(P.type,P.c,P.w,P.d,P.a,{zone:P.zone,tall:P.tall}),{wall:P.W,t:P.t})):null}function d(w,R,A={}){let E=n.slice().sort((U,B)=>B.L-U.L)[0],S=Math.atan2(E.u.y,E.u.x),I=t.poly.map(U=>U.x),P=t.poly.map(U=>U.y),z=(Math.min(...I)+Math.max(...I))/2,V=(Math.min(...P)+Math.max(...P))/2,j=[];for(let U=Math.min(...I);U<=Math.max(...I);U+=.1)for(let B=Math.min(...P);B<=Math.max(...P);B+=.1)j.push({x:U,y:B});let Y=A.near||{x:z,y:V};j.sort((U,B)=>Jn(Et(U,Y))-Jn(Et(B,Y)));let W=r.find(U=>U.type==="kitchen");for(let U of W?[.9,.7,.5]:[0]){let B=W&&Bt(dt(W.c,ht({x:-Math.sin(W.a),y:Math.cos(W.a)},U/2)),W.w,W.d+U,W.a);for(let[$,K,lt,ut]of R)for(let ct of j){let nt=Bt(ct,$,K,S),kt=Bt(ct,lt,ut,S);if(!(B&&fn(nt,B))&&o(nt,!1,kt))return h(w,ct,$,K,S,{zone:kt})}}return null}return{walls:n,placed:r,put:h,onWall:u,free:d,arrange:f,blank:w=>!w.windows.length&&!w.doors.length,byLen:w=>w.slice().sort((R,A)=>A.L-R.L),atWall:l,fits:o,mark:()=>r.length,reset:w=>{r.splice(w).forEach(A=>e.splice(e.indexOf(A),1))}}}function Nh(a,t,e){let n=e-a/2,i=[],s=t.windows.find(u=>u.t1>n+.9&&u.t0<n+a-.9),r=!(s&&s.t0<n+.7),o=r?0:a-.6;a>=2&&i.push({kind:"fridge",s:o,l:.6});let l=s?(s.t0+s.t1)/2-n-.3:r?1:a-1.6;l=Math.max(r&&a>=2?.7:.1,Math.min(l,a-(r||a<2?.7:1.3))),i.push({kind:"sink",s:l,l:.6});let h=[[r&&a>=2?.7:.1,l-.15],[l+.75,r||a<2?a-.1:a-.75]].filter(([u,f])=>f-u>=.6).sort((u,f)=>f[1]-f[0]-(u[1]-u[0]))[0];return h&&i.push({kind:"hob",s:h[0]+(h[1]-h[0]-.6)/2,l:.6}),i}function Ei(a,t){let e=n=>(i,s,r,o)=>Bt(dt(i,ht({x:-Math.sin(o),y:Math.cos(o)},n/2)),.7,r+n,o);return a.onWall("toilet",[[.4,.65]],t,{prefer:"end",clear:e(.6)})||a.onWall("toilet",[[.38,.6]],t,{prefer:"end",clear:e(.45)})}var Bo=(a,t)=>t===1&&a.length>1?a.slice(1).concat(a[0]):t===2?a.slice().reverse():a,Ri={bedroom(a,t,e){let i=t.area>=11?[[1.6,2],[1.4,2]]:[[1.4,2],[1.2,2]],s=Bo(a.byLen(a.walls.filter(l=>!l.facade)).sort((l,c)=>a.blank(c)-a.blank(l)||c.L-l.L),e.arr),r=(l,c,h,u)=>Bt(dt(l,ht({x:-Math.sin(u),y:Math.cos(u)},.3)),c+1.2,h+.6,u),o=a.onWall("bed",i,s,{clear:r});if(o||(o=a.onWall("bed",i,a.byLen(a.walls),{clear:r})),o||(o=a.onWall("bed",i,a.byLen(a.walls),{})),o)for(let l of[-1,1]){let c=dt(o.c,dt(ht(o.wall.u,l*(o.w/2+.27)),ht(o.wall.n,-(o.d/2)+.2))),h=Bt(c,.45,.4,o.a);a.fits(h,!1,null,o)&&a.put("nightstand",c,.45,.4,o.a)}a.onWall("wardrobe",[[2,.6],[1.6,.6],[1.2,.6]],a.byLen(a.walls.filter(l=>!o||l!==o.wall)).concat(o?[o.wall]:[]),{tall:!0,prefer:"end",clear:(l,c,h,u)=>Bt(dt(l,ht({x:-Math.sin(u),y:Math.cos(u)},.45)),c,h+.9,u)}),e.rooms===1&&(a.onWall("desk",[[1.2,.6],[1,.55]],a.byLen(a.walls.filter(l=>l.facade)).concat(a.byLen(a.walls.filter(l=>!l.facade))),{clear:(l,c,h,u)=>Bt(dt(l,ht({x:-Math.sin(u),y:Math.cos(u)},.35)),c,h+.7,u)}),a.onWall("tv",[[1.2,.4]],a.byLen(a.walls.filter(l=>!l.facade&&(!o||Yt(l.n,o.wall.n)<-.95)))))},living(a,t,e){if(e.rooms===0){let o=a.byLen(a.walls.filter(c=>!c.facade)),l=c=>(h,u,f,d)=>Bt(dt(h,ht({x:-Math.sin(d),y:Math.cos(d)},c/2)),u,f+c,d);a.onWall("kitchen",[[3,.6],[2.7,.6],[2.4,.6]],o,{prefer:"end",parts:Nh,clear:l(.9)}),a.onWall("bed",[[1.6,2],[1.4,2]],Bo(o,e.arr),{prefer:"end",clear:(c,h,u,f)=>Bt(dt(c,ht({x:-Math.sin(f),y:Math.cos(f)},.3)),h+1.2,u+.6,f)})||a.onWall("bed",[[1.4,2],[1.2,2]],Bo(o,e.arr),{prefer:"end",clear:l(.6)}),a.free("dining",[[.9,.9,.9,1.9],[.8,.8,.8,1.6]],{}),a.onWall("tv",[[1.2,.4]],o);return}let n=Bo(a.byLen(a.walls.filter(o=>!o.facade)),e.arr).concat(a.byLen(a.walls.filter(o=>o.facade))),i=o=>a.onWall("sofa",[[2.4,.95],[2.2,.95],[2,.95],[1.8,.9]],o,{clear:(l,c,h,u)=>Bt(dt(l,ht({x:-Math.sin(u),y:Math.cos(u)},.5)),c,h+1,u)}),s=(o,l)=>{let c=o.wall.n;for(let h of a.walls.filter(u=>Yt(u.n,c)<-.95&&Math.abs(Yt(Et(u.p,o.c),c))<l).sort((u,f)=>Math.abs(Yt(Et(u.p,o.c),c))-Math.abs(Yt(Et(f.p,o.c),c))))if(a.onWall("tv",[[1.6,.4],[1.2,.4]],[h],{prefer:Yt(Et(o.c,h.p),h.u)}))return!0;return!1},r=null;for(let o of[4.5,5.6,6.6])for(let l of n){if(r)break;let c=a.mark();r=i([l]),r&&!s(r,o)&&(a.reset(c),r=null)}if(r||(r=i(n)),r&&e.arr===1&&t.area>=16)for(let o of[1,-1]){let l=dt(r.c,dt(ht(r.wall.u,o*(r.w/2-.45)),ht(r.wall.n,r.d/2+.8)));if(a.fits(Bt(l,.9,.7,r.a+Math.PI/2),!1,null,r)){a.put("chaise",l,.9,.7,r.a+Math.PI/2);break}}if(r){let o=r.wall.n,l=dt(r.c,ht(o,r.d/2+.42+.275));a.put("rug",dt(r.c,ht(o,r.d/2+.55)),Math.min(2.4,r.w+.2),1.7,r.a,{decor:!0}),a.fits(Bt(l,1,.55,r.a),!1,null,r)&&a.put("coffee",l,1,.55,r.a)}!e.hasDining&&(e.diningInLiving&&t.area>=16||t.area>=30)&&a.free("dining",[[1.2,.8,1.2,1.9]],{near:r?dt(r.c,ht(r.wall.n,3.2)):null})},dining(a,t,e){let n=a.walls.find(s=>s.windows.length),i=e.arr===1&&n?dt(dt(n.p,ht(n.u,(n.windows[0].t0+n.windows[0].t1)/2)),ht(n.n,1.4)):null;a.free("dining",[[1.8,.9,1.8,2.1],[1.4,.8,1.4,1.9],[1.2,.8,1.2,1.9]],{near:i}),a.onWall("wardrobe",[[1.6,.45],[1.2,.45]],a.byLen(a.walls.filter(s=>!s.facade)),{tall:!0,prefer:"end"})},study(a){a.onWall("desk",[[1.4,.7],[1.2,.6]],a.byLen(a.walls.filter(t=>t.facade)),{clear:(t,e,n,i)=>Bt(dt(t,ht({x:-Math.sin(i),y:Math.cos(i)},.45)),e,n+.9,i)}),a.onWall("shelves",[[1.6,.35],[1.2,.35]],a.byLen(a.walls.filter(t=>!t.facade)),{tall:!0,prefer:"end"})},kitchen(a,t,e){let n=a.byLen(a.walls.filter(c=>!c.doors.length)),i=[];for(let c=3.6;c>=1.6-1e-9;c-=.2)i.push([Math.round(c*10)/10,.6]);let s=a.onWall("kitchen",i,n,{prefer:"end",parts:Nh,clear:(c,h,u,f)=>Bt(dt(c,ht({x:-Math.sin(f),y:Math.cos(f)},.45)),h,u+.9,f)});if(e.hasDining)return s;let r=a.walls.find(c=>c.windows.length),o=e.arr===1&&r?dt(dt(r.p,ht(r.u,(r.windows[0].t0+r.windows[0].t1)/2)),ht(r.n,.9)):null;return(t.area>=9.5?a.free("dining",[[1.2,.8,1.2,1.9],[.9,.9,.9,1.9]],{near:o}):a.free("dining",[[.8,.8,.8,1.6]],{near:o}))||(e.diningInLiving=!0),s},bath(a,t,e){let n=a.byLen(a.walls),i=()=>a.onWall("tub",[[1.7,.75],[1.6,.7]],n,{prefer:"end"}),s=()=>a.onWall("shower",[[.9,.9],[.8,.8]],n,{prefer:"end"}),r=()=>a.onWall("sink",[[.6,.45],[.5,.4]],n,{clear:(A,E,S,I)=>Bt(dt(A,ht({x:-Math.sin(I),y:Math.cos(I)},.35)),E,S+.7,I)}),o=a.mark(),l=e.arr===2||t.key==="bath2",c=["tub",1.7,.75,.4],h=["tub",1.5,.7,.4],u=["shower",.9,.9,.45],f=["shower",.8,.8,.4],d=["washer",.6,.6,.45],m=["toilet",.4,.62,.45],_=["sink",.6,.45,.4],x=["sink",.5,.4,.4],y=l?[u,c,h,f]:[c,h,u,f],w=[];t.key==="bath"&&e.hasWc?w.push(...e.hasStorage?[]:[[d,_],[d,x]],[_]):w.push(...t.key==="bath"&&!e.hasStorage?[[m,d,_],[m,d,x],[m,d]]:[],[m,_],[m,x]);for(let A of w)for(let E of y){let S=a.arrange([E].concat(A),n);if(S){if(!A.some(I=>I[0]==="sink")){let I=S.find(P=>P.type==="washer");a.put("sink",I.c,.5,.4,I.a,{decor:!0,zone:null})}return}}let R=(l?[[s,()=>Ei(a,n),r],[i,()=>Ei(a,n),r]]:[[i,()=>Ei(a,n),r],[s,()=>Ei(a,n),r]]).concat([[()=>Ei(a,n),s,r],[()=>Ei(a,n),r]]);for(let A of R){let E=A.map(S=>!!S());if(E[0]&&E[1])break;a.reset(o)}},wc(a){let t=a.byLen(a.walls);Ei(a,t),a.onWall("sink",[[.45,.35]],t,{prefer:"end"})},storage(a){let t=a.byLen(a.walls),e=(n,i,s,r)=>Bt(dt(n,ht({x:-Math.sin(r),y:Math.cos(r)},.3)),i,s+.6,r);a.onWall("washer",[[.6,.6]],t,{prefer:"end",clear:e}),a.onWall("shelves",[[1.6,.4],[1.2,.4],[.9,.4],[.6,.4]],t,{tall:!0,prefer:"end",clear:e})},hall(a){a.onWall("wardrobe",[[2.4,.45],[2,.45],[1.6,.45],[1.2,.45],[.9,.45]],a.byLen(a.walls),{tall:!0,prefer:"end",clear:(t,e,n,i)=>Bt(dt(t,ht({x:-Math.sin(i),y:Math.cos(i)},.37)),e,n+.74,i)}),a.onWall("bench",[[.9,.38]],a.byLen(a.walls),{prefer:"end"})},dressing(a){for(let t of a.byLen(a.walls)){if(a.placed.length>=2)break;let e=[];for(let n=Math.floor((t.L-.5)*10)/10;n>=.6-1e-9;n-=.2)e.push([Math.round(n*10)/10,.45],[Math.round(n*10)/10,.35]);a.onWall("shelves",e,[t],{tall:!0,prefer:"end"})}}};Ri.bedroom2=Ri.bedroom;Ri.bedroom3=Ri.bedroom;Ri.bath2=Ri.bath;function Uh(a){let t=a.look&&a.look.arr?a.look.arr|0:0,e=[],n={diningInLiving:!1,arr:t,rooms:a.roomCount,hasWc:a.rooms.some(s=>s.key==="wc"),hasStorage:a.rooms.some(s=>s.key==="storage"),hasDining:a.rooms.some(s=>s.key==="dining")},i=["kitchen","bath","bath2","wc","storage","hall","dressing","bedroom","bedroom2","bedroom3","study","dining","living"];return a.rooms.slice().sort((s,r)=>i.indexOf(s.key)-i.indexOf(r.key)).forEach(s=>{let r=Ri[s.key];r&&r(pm(a,s,e),s,n)}),e}function zh(a,t,e){let n=Ti(t.outline[0]),i=Ti(t.outline[1]),s=e.unit[0],r=e.unit[1],o=Math.atan2(r.y-s.y,r.x-s.x)-Math.atan2(i.y-n.y,i.x-n.x),l=Et(fr(s,-o),n),c=t.facade.map(([E,S])=>[Ti(E),Ti(S)]).sort((E,S)=>ur(S[0],S[1])-ur(E[0],E[1]))[0],h=t.outline.map(Ti),u=In(Et(c[1],c[0])),f={x:u.y,y:-u.x};je(h,dt(ht(dt(c[0],c[1]),.5),ht(f,.1)))&&(f=ht(f,-1));let d=Math.PI/2-Math.atan2(f.y,f.x),m=E=>fr(Ti(E),d),_=t.balcony&&t.balcony.kind!=="terrace"?t.balcony:null,x=h.map(m).concat(_?_.poly.map(m):[]),y=Dh([x]),w=E=>{let S=m(E);return{x:ee(S.x-y.x0),y:ee(S.y-y.y0)}},R={key:e.key,block:e.block,slot:e.slot,roomCount:e.rooms,area:e.area,kind:e.kind,terraceArea:e.terraceArea,tf:{theta:ee(d,6),x0:ee(y.x0,4),y0:ee(y.y0,4),ang:ee(o,6),tx:ee(l.x,4),ty:ee(l.y,4)},roomsArea:ee(t.roomsArea,2),size:{w:ee(y.x1-y.x0,2),h:ee(y.y1-y.y0,2)},outline:h.map(w),facade:t.facade.map(([E,S])=>[w(E),w(S)]),rooms:t.rooms.map(E=>({i:E.i,key:E.key,poly:E.poly.map(w),area:ee(E.area,2),label:w(E.label)})),walls:a.plans.walls(t).map(([E,S,I,P,,z])=>({a:w([E,S]),b:w([I,P]),kind:z})),windows:t.windows.map(E=>({room:E.room,a:w(E.a),b:w(E.b),door:!!E.door})),shafts:a.plans.shafts(t).map(([E,S,I,P,z])=>({room:E,poly:[[S,I],[P,I],[P,z],[S,z]].map(w)})),balcony:_?{kind:_.kind,room:_.room,poly:_.poly.map(w),area:ee(_.area,2),floor:e.floor||null}:null,terraceUnplaced:e.terraceArea>0&&!(_&&_.kind==="terrace"),north:(()=>{let E=fr(e.northBlock,d-o);return{x:ee(E.x),y:ee(E.y),fromApi:e.northFromApi}})(),look:t.look||{arr:0,style:"modern"},layout:t.layoutN||1,apartments:[]},A=(E,S,I)=>{let[P,z]=I?[E.a,E.b]:[E.b,E.a],V=ur(P,z),j=ht(Et(z,P),1/V),Y=R.rooms[S];if(!Y)return!1;let W={x:-j.y,y:j.x},U=ht(dt(E.a,E.b),.5);je(Y.poly,dt(U,ht(W,.05)))||(W=ht(W,-1));let B=[dt(P,ht(W,V)),dt(P,ht(dt(W,j),V*Math.SQRT1_2)),dt(P,ht(W,V*.5))],$=K=>Ai(Y.poly).every(([lt,ut])=>fs(K,lt,ut)>.06);return B.every(K=>je(Y.poly,K)&&je(R.outline,K)&&$(K))};return R.doors=t.doors.map(E=>{let[S,I]=E.rooms,P=S>=0?t.rooms[S].key:"out",z=I>=0?t.rooms[I].key:"out",V=I<0?S:P==="hall"?I:z==="hall"?S:I,j=V===S?I:S;I>=0&&t.rooms[V].area<4.5&&j>=0&&(V=j);let Y={rooms:E.rooms,a:w(E.a),b:w(E.b),open:!!E.open,into:V,entrance:I<0};if(Y.open||Y.entrance)return Y;let W=V===S?I:S;for(let[U,B]of[[V,!0],[V,!1],[W,!0],[W,!1]])if(U>=0&&A(Y,U,B))return Object.assign(Y,{into:U},B?{}:{a:Y.b,b:Y.a});return e.problems.push(`${e.key}: \u0434\u0432\u0435\u0440\u044C ${t.rooms[S]?t.rooms[S].key:"?"}\u2013${t.rooms[I]?t.rooms[I].key:"?"} \u043D\u0435 \u043E\u0442\u043A\u0440\u044B\u0432\u0430\u0435\u0442\u0441\u044F \u0432\u043D\u0443\u0442\u0440\u0438 \u043A\u0432\u0430\u0440\u0442\u0438\u0440\u044B`),Y}),R.furniture=Uh(R).map(E=>({type:E.type,room:E.room,c:{x:ee(E.c.x),y:ee(E.c.y)},w:E.w,d:E.d,a:ee(E.a,4),tall:E.tall,decor:E.decor,parts:E.parts,poly:E.poly})),R}var mm={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]},pr=a=>Math.atan2(Math.sin(a),Math.cos(a)),gm={bed:5,sofa:4,kitchen:4,sink:3,toilet:2,tub:2,shower:2,closet:2,table:2};function Oh(a,t,e){if(!a||!a.plans||t.slot==null||!(t.slot>=0))return null;let n=a.plans.forUnit(t.block,t.floor,t.areas,t.slot,t.rooms,{terrace:t.kind==="penthouse",layoutCode:t.layoutCode});if(!n)return null;let i=a.plans.layout(t.rooms,t.area,null,n);if(!i||!i.rooms||!i.rooms.length||!i.windows.length)return null;i.balcony&&i.balcony.kind==="terrace"&&(i.balcony=null);let s=null,r=null;try{r=zh(a,i,{problems:[],unit:i.outline.map(N=>({x:N.x,y:N.y})),key:"tour",block:"",slot:t.slot,rooms:t.rooms,area:t.area,kind:t.kind,terraceArea:null,northBlock:{x:0,y:-1},northFromApi:!1});let{theta:p,x0:b,y0:v}=r.tf,M=Math.cos(-p),T=Math.sin(-p),C=(N,H)=>({x:N*M-H*T,y:N*T+H*M}),L=N=>C(N.x+b,N.y+v);s=r.furniture.map(N=>{let H=Math.cos(N.a),X=Math.sin(N.a),Q=L(N.c),tt=C(H,X),G=i.rooms[N.room],k={x:-tt.y,y:tt.x},it=Z=>Math.min(...G.poly.map((st,ot)=>{let xt=G.poly[(ot+1)%G.poly.length],Zt=xt.x-st.x,se=xt.y-st.y,pe=Math.max(0,Math.min(1,((Z.x-st.x)*Zt+(Z.y-st.y)*se)/(Zt*Zt+se*se||1)));return Math.hypot(Z.x-st.x-Zt*pe,Z.y-st.y-se*pe)}));G&&it({x:Q.x+k.x*N.d/2,y:Q.y+k.y*N.d/2})<it({x:Q.x-k.x*N.d/2,y:Q.y-k.y*N.d/2})&&(k={x:-k.x,y:-k.y});let F=(N.parts||[]).find(Z=>Z.kind==="fridge"),J=F?-N.w/2+F.s+F.l/2:0,q={x:Q.x+tt.x*J,y:Q.y+tt.y*J};return{type:N.type,room:N.room,c:Q,n:k,w:N.w,d:N.d,decor:!!N.decor,fridgeX:(q.x-Q.x)*k.y-(q.y-Q.y)*k.x}})}catch{s=null}let o=Lh(a,i,s),l=o.group,c=i.w/2,h=i.d/2;o.inner.position.set(-c,0,-h),l.updateMatrixWorld(!0);let u=new Ut(new Fe(i.w+1,.1,i.d+1),new Dt);u.position.set(0,2.78,0),u.castShadow=!0,u.visible=!1,l.add(u);let f=!1,d=p=>({x:p.x-c,z:p.y-h}),m=o.walls.map(([p,b,v,M])=>[p-c,b-h,v-c,M-h]),_=(p,b)=>{let v=!1,M=i.outline;for(let T=0,C=M.length-1;T<M.length;C=T++)M[T].y>b!=M[C].y>b&&p<(M[C].x-M[T].x)*(b-M[T].y)/(M[C].y-M[T].y)+M[T].x&&(v=!v);return v},x=i.windows.map(p=>{let b=Math.hypot(p.b.x-p.a.x,p.b.y-p.a.y)||1,v=(p.a.x+p.b.x)/2,M=(p.a.y+p.b.y)/2,T=(p.b.y-p.a.y)/b,C=-(p.b.x-p.a.x)/b;return _(v+T*.2,M+C*.2)&&(T=-T,C=-C),{room:p.room,L:b,x:v-c,z:M-h,nx:T,nz:C}}),y=p=>{let b=i.rooms.find(M=>M.i===p.room);if(!b)return 9;let v=0;return b.poly.forEach((M,T)=>{let C=b.poly[(T+1)%b.poly.length],L=Math.hypot(C.x-M.x,C.y-M.y)||1,N=Q=>Math.abs((Q.x-M.x)*(C.y-M.y)-(Q.y-M.y)*(C.x-M.x))/L,H={x:(p.a.x+p.b.x)/2,y:(p.a.y+p.b.y)/2},X=((H.x-M.x)*(C.x-M.x)+(H.y-M.y)*(C.y-M.y))/L;N(p.a)<.03&&N(p.b)<.03&&X>-.05&&X<L+.05&&(v=Math.max(v,L))}),v};i.windows.forEach((p,b)=>{x[b].counted=y(p)>=.9}),x.some(p=>p.counted)||x.forEach(p=>{p.counted=!0});let w=new Map;for(let p of x){let b=Math.round(Math.atan2(p.nx,-p.nz)/(Math.PI/4)),v=w.get(b)||[0,0,0];v[0]+=p.L,v[1]+=p.nx*p.L,v[2]+=p.nz*p.L,w.set(b,v)}let R=t.sides&&t.sides.length?t.sides[0]:t.model.front?"S":"N",[A,E]=mm[R],S=(p,b)=>Math.abs(p)>Math.abs(b)?p>0?"E":"W":b>0?"S":"N",I=(p,b)=>{let v={};for(let M of x){if(!M.counted)continue;let T=S(M.nx*p+M.nz*b,-M.nx*b+M.nz*p);v[T]=(v[T]||0)+1}return Object.keys(v).sort((M,T)=>v[T]-v[M]||"NESW".indexOf(M)-"NESW".indexOf(T))},P=(t.sides||[]).join(),z=p=>[...p].sort().join(),V=p=>Math.max(...p)-Math.min(...p),j=p=>{let b=Math.cos(p),v=Math.sin(p);return Math.max(0,V(i.outline.map(M=>M.x*b+M.y*v))-28.1,V(i.outline.map(M=>-M.x*v+M.y*b))-22.1)},Y=[...w.values()].flatMap(([p,b,v])=>[0,4,-4,8,-8,12,-12,16,-16,20,-20,24,-24,28,-28,32,-32,36,-36,40,-40,44,-44].map(M=>{let T=pr(Math.atan2(A,E)-Math.atan2(b,v)+M*Math.PI/180),C=I(Math.cos(T),Math.sin(T));return{th:T,mx:b/p,mz:v/p,score:(C.join()===P?2e3:z(C)===z(t.sides||[])?1e3:0)+p-Math.abs(M)*4-j(T)*150}})).sort((p,b)=>b.score-p.score)[0],W=Y.th,U=null;if(t.site&&n.frame){let p=n.frame,b=(t.site.pos&&t.site.pos.rotationDeg||0)*Math.PI/180,v=p.ang+b;U=(M,T)=>{let C=M+p.x0,L=T+p.y0,N=C*Math.cos(p.ang)-L*Math.sin(p.ang),H=C*Math.sin(p.ang)+L*Math.cos(p.ang),X=a.geom.place([{x:N,y:H}],t.site.pos)[0];return[X.x-t.site.cx,X.y-t.site.cz]},W=pr(-v)}let{mx:B,mz:$}=Y,K=Math.cos(W),lt=Math.sin(W),ut=(p,b)=>[p*K+b*lt,-p*lt+b*K],ct=x.filter(p=>p.nx*B+p.nz*$>.9),nt=ct.reduce((p,b)=>p+b.x,0)/ct.length,kt=ct.reduce((p,b)=>p+b.z,0)/ct.length,[Tt,It]=ut(nt,kt),Gt=U?(()=>{let[p,b]=U(c,h);return{x:p,z:b}})():{x:(A?t.model.bx+A*13.6:t.model.x)-Tt,z:(E?t.model.bz+E*10.7:t.model.z)-It},Vt={hx:14.05,hz:11.05},He=p=>p.map(b=>{let[v,M]=ut(b.x-c,b.y-h);return[v+Gt.x,M+Gt.z]}),At=(p,b,v)=>{let M=He(i.outline).map(L=>L[v]),T=Math.min(...M)-(p-b),C=p+b-Math.max(...M);return T<0&&C<0?(C-T)/2:T<0?-T:C<0?C:0};U||(Gt.x+=At(t.model.bx,Vt.hx,0),Gt.z+=At(t.model.bz,Vt.hz,1));let de=He(i.outline),Ge=U?0:Math.max(0,...de.map(([p,b])=>Math.max(Math.abs(p-t.model.bx)-Vt.hx,Math.abs(b-t.model.bz)-Vt.hz))),jn=(p,b,v)=>{let M=!1;for(let T=0,C=p.length-1;T<p.length;C=T++)p[T].y>v!=p[C].y>v&&b<(p[C].x-p[T].x)*(v-p[T].y)/(p[C].y-p[T].y)+p[T].x&&(M=!M);return M},Pi=i.rooms.filter(p=>/balcony|terrace|loggia/.test(p.key||"")).map(p=>p.poly).concat(i.balcony&&i.balcony.poly?[i.balcony.poly]:[]),Qn={living:"living",kitchen:"kitchen",bath:"bath",bath2:"bath",wc:"bath",study:"study",dining:"dining",hall:"hall",dressing:"dressing",storage:"storage",balcony:"balcony",loggia:"balcony",terrace:"terrace"},zt=o.rooms.filter(p=>/^bedroom/.test(p.key)).length,Li=0,Ln=p=>p.map(([b,v])=>[b-c,v-h]),Dn=o.items.filter(p=>!p.hung&&!p.low).map(p=>({...p,rect:Ln(p.rect)})),Nn=Dn.filter(p=>p.tall).flatMap(p=>p.rect.map((b,v)=>[...b,...p.rect[(v+1)%4]])),Un=m.concat(Nn),tn=(p,b,[v,M,T,C])=>{let L=T-v,N=C-M,H=Math.max(0,Math.min(1,((p-v)*L+(b-M)*N)/(L*L+N*N||1)));return Math.hypot(p-v-L*H,b-M-N*H)},zn=(p,b,v)=>{let M=!0;for(let C=0;C<4;C++){let L=v[C],N=v[(C+1)%4];(N[0]-L[0])*(b-L[1])-(N[1]-L[1])*(p-L[0])<0&&(M=!1)}let T=!0;for(let C=0;C<4;C++){let L=v[C],N=v[(C+1)%4];(N[0]-L[0])*(b-L[1])-(N[1]-L[1])*(p-L[0])>0&&(T=!1)}return M||T},ti=(p,b)=>{let v=9;for(let M of m)v=Math.min(v,tn(p,b,M)-.08);for(let M of Dn)v=Math.min(v,zn(p,b,M.rect)?-1:Math.min(...M.rect.map((T,C)=>tn(p,b,[...T,...M.rect[(C+1)%4]]))));return v},Te=(p,b,v,M)=>{let T=v-p,C=M-b,L=1;for(let[N,H,X,Q]of Un){let tt=X-N,G=Q-H,k=tt*C-G*T;if(Math.abs(k)<1e-9)continue;let it=(tt*(H-b)-G*(N-p))/k,F=(T*(H-b)-C*(N-p))/k;it>1e-4&&F>=-.001&&F<=1.001&&(L=Math.min(L,it))}return L},We=p=>/^(bath|wc|hall|dressing|storage)/.test(p.key);function gs(p){let b=o.geo.find(q=>q.r.i===p.i),v=b?b.poly:i.balcony&&i.balcony.poly;if(!v)return{x:p.cx-c,z:p.cy-h,yaw:0,clear:0,free:0,seen:0};let M=v.map(q=>q.x),T=v.map(q=>q.y),C=Math.min(...M),L=Math.max(...M),N=Math.min(...T),H=Math.max(...T),X=[],Q=[],tt=[],G=9;for(let q=0;q<G;q++)for(let Z=0;Z<G;Z++){let st=C+(L-C)*(q+.5)/G,ot=N+(H-N)*(Z+.5)/G;Cn(v,st,ot)&&X.push([st-c,ot-h])}for(let q of v){let Z=(C+L)/2,st=(N+H)/2;X.push([q.x+(Z-q.x)*.06-c,q.y+(st-q.y)*.06-h])}for(let q of o.items)if(q.room===p.i&&!q.low){let Z=q.rect,st=[(Z[0][0]+Z[2][0])/2-c,(Z[0][1]+Z[2][1])/2-h],ot=[(Z[2][0]+Z[3][0])/2-c,(Z[2][1]+Z[3][1])/2-h];tt.push([ot[0]+(ot[0]-st[0])*.1,ot[1]+(ot[1]-st[1])*.1,gm[q.o]||1])}let k=b?b.walls.flatMap(q=>q.wins.filter(Z=>!Z.frost).map(Z=>[.25,.5,.75].map(st=>{let ot=Z.a+(Z.b-Z.a)*st;return[q.x+q.ux*ot+q.nx*.25-c,q.z+q.uz*ot+q.nz*.25-h]}))):[],it=null;if(b)for(let q of b.walls)for(let Z of q.doors){let st=(Z.a+Z.b)/2;if(Z.entrance&&(it=[q.x+q.ux*st+q.nx*.2-c,q.z+q.uz*st+q.nz*.2-h]),!(Z.entrance&&b.key==="hall"))for(let ot of p.area<8?[.1,.25,.4,.6,.75,.95]:[.6,.75,.95,1.2])for(let xt of[0,-.3,.3,-.6,.6])Q.push([q.x+q.ux*(st+xt)+q.nx*(q.h+ot)-c,q.z+q.uz*(st+xt)+q.nz*(q.h+ot)-h,1])}for(let q of X)Q.push([...q,0]);let F=innerWidth<innerHeight?.34:.78,J=null;for(let q of p.area<8?[.3,.2,.05]:[.5,.4,.3,.2,.05]){for(let[Z,st,ot]of Q){if(!Cn(v,Z+c,st+h))continue;let xt=ti(Z,st);if(xt<q)continue;let Zt=X.map(([ne,re])=>({a:Math.atan2(-(ne-Z),-(re-st)),ok:Math.hypot(ne-Z,re-st)>.3&&Te(Z,st,ne,re)>.98})),se=tt.map(([ne,re,ni])=>({k:ni,a:Math.atan2(-(ne-Z),-(re-st)),ok:Math.hypot(ne-Z,re-st)>(p.area>8?1.3:.35)&&Te(Z,st,ne,re)>.97})),pe=k.map(ne=>ne.map(([re,ni])=>({a:Math.atan2(-(re-Z),-(ni-st)),ok:Te(Z,st,re,ni)>.97})));for(let ne=0;ne<32;ne++){let re=ne*Math.PI/16,ni=Xe=>Xe.ok&&Math.abs(pr(Xe.a-re))<F,sc=Zt.filter(ni).length/Zt.length,rc=pe.length?pe.reduce((Xe,xs)=>Math.max(Xe,xs.filter(ni).length/3),0):0,oc=Te(Z,st,Z-Math.sin(re)*12,st-Math.cos(re)*12)*12,Wh=it&&p.key==="hall"&&Math.abs(pr(Math.atan2(-(it[0]-Z),-(it[1]-st))-re))<F*.75&&Te(Z,st,it[0],it[1])>.97?.9:0,Xh=se.length?se.filter(Xe=>Xe.ok&&Math.abs(pr(Xe.a-re))<F*.7).reduce((Xe,xs)=>Xe+xs.k,0)/se.reduce((Xe,xs)=>Xe+xs.k,0):0,ac=sc*(F<.5?.45:1)+Xh*(F<.5?1.2:.8)+rc*(F<.5?.15:.5)+(ot?.2:0)+Wh+Math.min(oc,p.key==="hall"?1.5:4)*.07-Math.max(0,.5-xt)*.8;(!J||ac>J.score)&&(J={x:Z,z:st,yaw:re,clear:oc,free:xt,seen:sc,glass:rc,score:ac})}}if(J)break}return J}let ei=o.rooms.map(p=>{let b=gs(p),v=/^bedroom/.test(p.key)?zt>1?e("room.bedroom",{n:++Li}):e("room.bedroomOne"):e("room."+(Qn[p.key]||"second"));return{i:p.i,key:p.key,name:v,area:p.area,x:b.x,z:b.z,yaw:b.yaw,clear:b.clear,free:b.free,seen:b.seen,glass:b.glass,pitch:p.area<8&&We(p)?-.26:p.area<14?-.15:-.1}}).sort((p,b)=>p.key==="living"?-1:b.key==="living"?1:0),g=.28;return{face:r?{nx:Math.cos(Math.PI/2-r.tf.theta),nz:Math.sin(Math.PI/2-r.tf.theta)}:null,group:l,ceiling:{get visible(){return f},set visible(p){f=p,o.setCeiling(p),u.visible=p}},rooms:ei,turn:W,at:Gt,side:R,size:Math.max(i.w,i.d),kind:"generated",sides:I(K,lt),plan:de,over:Ge,items:o.items,windows:o.windows,looks:o.windows.filter(p=>!p.frosted).map(p=>{let[b,v]=ut(p.x-c,p.z-h),[M,T]=ut(p.nx,p.nz);return[b+Gt.x,v+Gt.z,M,T,p.width/2]}),lamps:o.spots.map(p=>({key:p.key,x:p.x-c,z:p.z-h})),sheet(){if(!r)return null;let{theta:p,x0:b,y0:v}=r.tf,M=Math.cos(p),T=Math.sin(p),C=(N,H)=>({x:+(N*M-H*T-b).toFixed(3),y:+(N*T+H*M-v).toFixed(3)}),L={table:"dining",shelf:"shelves"};return{rooms:i.rooms.map(N=>({key:N.key,area:+N.area.toFixed(2)})),doors:r.doors.map(N=>({a:N.a,b:N.b,into:N.into})),windows:o.openings.map(N=>({i:N.i,room:N.room,a:C(...N.ends[0]),b:C(...N.ends[1])})),furniture:o.items.map(N=>{let H=N.rect,X=(H[0][0]+H[2][0])/2,Q=(H[0][1]+H[2][1])/2;return{type:L[N.o]||N.o,c:C(X,Q)}})}},clashes(){let p=Dn,b=[],v=o.items;for(let M=0;M<v.length;M++){let T=v[M];for(let C=M+1;C<v.length;C++){let L=v[C];if(T.low&&!L.tall||L.low&&!T.tall)continue;let N=Math.min(us(T.rect,L.rect),Math.min(T.y1,L.y1)-Math.max(T.y0,L.y0));N>.02&&b.push([T.o,L.o,+N.toFixed(3)])}!T.hung&&T.y0>.03&&b.push([T.o,"in the air",+T.y0.toFixed(3)]),T.hung&&T.back>.03&&b.push([T.o,"off the wall",+T.back.toFixed(3)])}for(let M of p)for(let[T,C,L,N]of m)for(let X=0;X<=24;X++)if(zn(T+(L-T)*X/24,C+(N-C)*X/24,M.rect)){b.push([M.o,"wall",0]);break}return b},inside:(p,b)=>jn(i.outline,p+c,b+h)||Pi.some(v=>jn(v,p+c,b+h)),move(p,b){for(let v=0;v<4;v++)for(let[M,T,C,L]of m){let N=C-M,H=L-T,X=Math.max(0,Math.min(1,((p-M)*N+(b-T)*H)/(N*N+H*H||1))),Q=p-M-N*X,tt=b-T-H*X,G=Math.hypot(Q,tt);G<g&&(p+=Q/(G||1)*(g-G),b+=tt/(G||1)*(g-G))}return[p,b]},near(p,b){return ei.reduce((v,M)=>Math.hypot(M.x-p,M.z-b)<Math.hypot(v.x-p,v.z-b)?M:v)},lampAt(p,b){let v=o.geo.find(C=>Cn(C.poly,p+c,b+h)),M=o.spots.find(C=>v&&C.i===v.r.i)||o.spots[0],T=(i.rooms.find(C=>C.i===M.i)||{area:14}).area;return{x:M.x-c,z:M.z-h,k:Math.max(.22,Math.min(1,T/15))}},sun(p){let b=p.x*K-p.z*lt,v=p.x*lt+p.z*K,M=0;for(let T of x)M=Math.max(M,(b*T.nx+v*T.nz)/(Math.hypot(b,p.y,v)||1));return{x:b,y:p.y,z:v,meets:Math.max(0,M)}},dispose(){o.dispose(),u.geometry.dispose(),u.material.dispose()}}}var tc=8.15,xm=2.41,Qe=11.4,Vo=27,ds=2.9,Ci=13,Fh=2.8,_m=1.15,Bh=a=>a*xm+1.17,kh=[[1,-2],[-1,-2],[1,1],[-1,1]],jl=a=>Math.max(0,Math.min(1,(a-Qe-.2)/Ci))*ds,$n=class{constructor(t){this.p=t,this.l=[0];for(let e=1;e<t.length;e++)this.l.push(this.l[e-1]+Math.hypot(t[e][0]-t[e-1][0],t[e][1]-t[e-1][1]));this.length=this.l[this.l.length-1]}at(t){let e=1;for(;e<this.p.length-1&&this.l[e]<t;)e++;let n=this.p[e-1],i=this.p[e],s=(t-this.l[e-1])/(this.l[e]-this.l[e-1]);return[n[0]+(i[0]-n[0])*s,n[1]+(i[1]-n[1])*s]}};function Ql(a,t,e,n){let i=Math.sign(a)===t?4:4.4,s=a+t*i,r=e+n*i,o=[];for(let l=0;l<=14;l++){let c=l/14*(Math.PI/2);o.push([s-t*i*Math.cos(c),r-n*i*Math.sin(c)])}return o.push([t*tc,e]),o}function Vh(a,t){let e=new yt,{t:n}=a,i=new te;e.name="garage",e.userData.rtSkip=!0;let s=Math.atan2(ds,Ci),r=Math.hypot(ds,Ci),o=Qe+.2+Ci/2;i.box(566e4,0,ds/2-.06,o,6.2,.12,r,0,-s).box(566e4,0,ds-.06,Qe+Ci+2.2,6.2,.12,4.2);for(let U of[-1,1])i.box(9410458,U*3.2,4.2,Qe+8.1,.2,9.6,17.4).box(15249980,U*3.08,.9,o,.04,.16,r,0,-s);for(let U=0;U<5;U++)i.box(15784352,0,ds*((U+.5)/5)+.02,Qe+.2+Ci*((U+.5)/5),.1,.02,1.1,0,-s);i.box(566e4,0,-.06,11.35,6.2,.12,.9),i.light("box",13624046,0,4.6,Qe+Ci+4.3,6.2,6.4,.1);for(let U of[-1,1])i.box(14277852,U*2.82,.5,Qe-.1,.26,1,.26).box(13125419,U*2.82,1.03,Qe-.1,.28,.06,.28);e.add(i.build(!1));let l=U=>{let B=new yt,$=new te;for(let K=0;K<6;K++)$.box(K%2?14039082:16053488,-U*(.22+K*.43),0,0,.43,.09,.05);return B.add($.build(!1)),B.position.set(U*2.82,.92,Qe-.1),e.add(B),{a:B,s:U,open:0,want:0}},c={in:l(1),out:l(-1)},h=(U,B)=>{let $=new Ut(new oe(.2,.2),new Dt({color:B}));return $.position.set(U,3.2,10.86),$.rotation.y=Math.PI,e.add($),$},u=h(-2.5,"#4a1712"),f=h(-2.22,"#27e06a"),d=t.free!=null?n("city.freeSpaces",{n:t.free}):t.spaces!=null?n("sign.spaces",{n:t.spaces}):null;if(d){let U=ke(4,.46,ye(1024,118,(B,$,K)=>{B.fillStyle="#0d1a16",B.fillRect(0,0,$,K),B.fillStyle="#5cf0a0",B.font="700 62px Onest, Arial, sans-serif",B.textAlign="center",B.textBaseline="middle",B.fillText(d,$/2,K/2+3,$-40)}),{basic:!0});U.position.set(.1,3.2,10.86),U.rotation.y=Math.PI,e.add(U)}let m=ye(128,256,U=>{U.fillStyle="#fff",U.fillRect(50,96,28,150),U.beginPath(),U.moveTo(64,6),U.lineTo(114,106),U.lineTo(14,106),U.fill()});for(let U of[8.2,1.2,-5.6])for(let B of[1,-1]){let $=ke(.7,1.4,m,{basic:!0,transparent:!0});$.material.opacity=.8,$.rotation.set(-Math.PI/2,0,B>0?0:Math.PI),$.position.set(B*1.5,.02,U),e.add($)}let _=[],x=U=>{let B=a.kinds[U%a.kinds.length],$=a.paints[B],K=a.makeCar(B,$[(U*3+1)%$.length],!1,e),lt={obj:K.outer,wheels:K.wheels,head:K.head,tail:K.tail,length:K.length,half:K.half,yaw:0,roll:0};return _.push(lt),lt},y=(U,B,$,K)=>{U.obj.position.set(B,jl($),$),U.yaw=K,U.obj.rotation.set(0,K,0)},w=0,R=t.phone?4:8;for(let U of[1,-1])for(let B=-3;B<=3;B++)kh.some($=>$[0]===U&&$[1]===B)||(B+(U>0?1:0))%4===0||w>=R||y(x(w++),U*tc,Bh(B),((B+w)%2?U:-U)*Math.PI/2);let A=kh.map(([U,B])=>({side:U,z:Bh(B),car:null,nose:!0}));for(let U of[0,3]){let B=A[U],$=x(w++);B.car=$,y($,B.side*tc,B.z,B.side*Math.PI/2)}let E=[x(w++),x(w++)];E.forEach(U=>{U.obj.visible=!1});let S=null,I=1.5,P=0,z={in:0,out:0};function V(){let U=A.filter(K=>K.car),B=A.filter(K=>!K.car),$=B.length>2||B.length>1&&P%2===0;if(P++,$&&E.length){let K=B[P%B.length],lt=E.shift(),ut=P%3!==0;lt.obj.visible=!0,K.car=lt,K.nose=ut;let ct=ut?[{way:new $n([[1.5,Vo],...Ql(1.5,K.side,K.z,1)])}]:[{way:new $n([[1.5,Vo],[1.5,K.z-(K.side>0?4:4.4)]])},{way:new $n(Ql(1.5,K.side,K.z,-1)),back:!0}];S={c:lt,legs:ct,i:0,s:0,v:Fh,gate:c.in,kind:"in"},j(lt,ct[0],0)}else if(U.length){let K=U[P%U.length],lt=K.car,ut=K.nose?-1:1,ct=Ql(-1.5,K.side,K.z,ut).reverse();K.car=null;let nt=K.nose?[{way:new $n(ct),back:!0},{way:new $n([ct[ct.length-1],[-1.5,Vo]])}]:[{way:new $n([...ct,[-1.5,Vo]])}];S={c:lt,legs:nt,i:0,s:0,v:0,gate:c.out,kind:"out"}}}let j=(U,B,$)=>{let K=B.way.at($+1.35),lt=B.way.at($-1.35),ut=B.back?-1:1,ct=jl(K[1]),nt=jl(lt[1]);U.obj.position.set((K[0]+lt[0])/2,(ct+nt)/2,(K[1]+lt[1])/2),U.yaw=Math.atan2((K[0]-lt[0])*ut,(K[1]-lt[1])*ut),U.obj.rotation.set(-Math.atan2((ct-nt)*ut,Math.hypot(K[0]-lt[0],K[1]-lt[1])),U.yaw,0,"YXZ")};function Y(U){let{c:B,legs:$}=S,K=$[S.i],lt=K.way.length-S.s,ut=B.obj.position,ct=K.back?-1:1,nt=Math.sin(B.yaw)*ct,kt=Math.cos(B.yaw)*ct,Tt=lt,It=(Qe-.1-ut.z)*Math.sign(kt||1)-B.length/2,Gt=Math.abs(ut.z-Qe)<7.5&&Math.abs(kt)>.9;S.gate.want=Gt&&It>-B.length-.8?1:0,S.gate.open<.92&&It>.1&&It<7&&(Tt=Math.min(Tt,It-.7));let Vt=t.visitor();if(Vt){let At=Vt.x-ut.x,de=Vt.z-ut.z,Ge=At*nt+de*kt;Math.abs(At*kt-de*nt)<B.half+.3&&Ge>0&&(Tt=Math.min(Tt,Ge-B.length/2-1.1))}let He=Math.min(K.back?_m:Fh,Math.sqrt(Math.max(0,1.6*Tt)));S.v+=Math.max(-4*U,Math.min(1.4*U,He-S.v)),Tt<.02&&(S.v=0),S.s=Math.min(K.way.length,S.s+Math.max(0,S.v)*U),j(B,K,S.s),B.roll+=S.v*U*3*ct;for(let At of B.wheels)At.node.rotation.x=B.roll;B.head.forEach(At=>{At.material.opacity=.75}),B.tail.forEach(At=>{At.material.opacity=He<S.v-.02||S.v<.1||K.back?.9:.35}),lt<.05&&(S.i++,S.s=0,S.v=0,S.i>=$.length&&([...B.head,...B.tail].forEach(At=>{At.material.opacity=0}),S.kind==="out"&&(B.obj.visible=!1,E.push(B)),S.gate.want=0,z[S.kind]++,S=null,I=2.5))}function W(U){if(t.still)return;U=Math.min(U,.1),S?Y(U):(I-=U)<0&&V();let B=!1;for(let $ of["in","out"]){let K=c[$];K.open+=Math.max(-.7*U,Math.min(.9*U,K.want-K.open)),K.a.rotation.z=-K.s*K.open*1.45,B=B||K.open>.9}f.material.color.set(B?"#27e06a":"#123f22"),u.material.color.set(B?"#4a1712":"#ff3b2a")}return W(0),{group:e,tick:W,blocked(U,B){return _.some($=>{if(!$.obj.visible||$.obj.position.z>13)return!1;let K=U-$.obj.position.x,lt=B-$.obj.position.z,ut=Math.sin($.yaw),ct=Math.cos($.yaw);return Math.abs(K*ut+lt*ct)<$.length/2+.3&&Math.abs(K*ct-lt*ut)<$.half+.3})},state:()=>({cars:_.filter(U=>U.obj.visible).length,empty:14-_.filter(U=>U.obj.visible&&Math.abs(U.obj.position.x)>7).length,moving:S?S.kind:null,done:{...z},gate:{in:+c.in.open.toFixed(2),out:+c.out.open.toFixed(2)},at:S?[S.c.obj.position.x,S.c.obj.position.y,S.c.obj.position.z].map(U=>+U.toFixed(2)):null,text:d,boxes:_.filter(U=>U.obj.visible).map(U=>[U.obj.position.x,U.obj.position.z,U.yaw,U.length,U.half].map(B=>+B.toFixed(3)))}),dispose(){e.traverse(U=>{U.userData.own&&U.geometry&&U.geometry.dispose()})}}}var Pn=.36,ps=10.62,ym=8.3,ec={z:2.2,h:6,k:.86},dn={x:9,hx:2.85,back:4.7},Hh=1/.8,ms=2304812,Gh=10134438,Ho=15524819,vm=["food","pharmacy","cafe"],Mm={food:[14239791,15311162,8367677,15852744,11680328],pharmacy:[15266801,8176568,16777215,12114408,4169615],cafe:[15785407,13208139,9263668,15254671,6064730]},bm={food:"#1f5a3c",pharmacy:"#15706b",cafe:"#6a3f24"},nc=class{constructor(t,e){Object.assign(this,t),this.open=0,this.want=0,this.leaves=[],this.group=new yt,this.group.position.set(this.x,Pn,this.z);let n=this.w/2,i=2.2;for(let s of[-1,1]){let r=new te,o=new yt;for(let c of[.04,i-.04])r.box(Gh,0,c,0,n,.08,.05);for(let c of[-1,1])r.box(Gh,c*(n/2-.03),i/2,0,.06,i,.05);for(let c of[-1,1])r.box(14146781,-s*(n/2-.13),1.05,c*.055,.035,.5,.035);o.add(r.build(!1));let l=new Ut(new oe(n-.1,i-.14),e);l.position.y=i/2,o.add(l),this.group.add(o),this.leaves.push([o,s])}this.place()}place(){let t=this.open*this.open*(3-2*this.open);for(let[e,n]of this.leaves)e.position.x=n*(this.w/4+t*this.w*.47)}get pass(){return this.open>.6}update(t,e){this.want=e.some(n=>{let[i,s]=this.frame?ue(this.frame,n.x,n.z):[n.x,n.z];return Math.abs(s-this.lz)<n.near&&Math.abs(i-this.lx)<this.w/2+.7})?1:0,this.open!==this.want&&(this.open=this.want?Math.min(1,this.open+t*Hh):Math.max(0,this.open-t*Hh),this.place())}},Go=class{constructor({scene:t,t:e,lobby:n,shops:i}){this.group=new yt,this.group.name="rooms",this.doors=[],this.boxes=[],this.areas=[],this.towers=bt.map(s=>t.getObjectByName("Tower "+s.code)),this.parts=[],this.glass=new Dt({color:12903146,transparent:!0,opacity:.17,depthWrite:!1,side:2}),this.hintIn=this.hint(e("city.enter")),this.hintOut=this.hint(e("city.leave")),this.hintMesh=ke(.84,.23,this.hintIn,{basic:!0,transparent:!0}),this.hintMesh.material.side=2,this.hintMesh.visible=!1,this.group.add(this.hintMesh),this.local=bt.map(()=>({areas:[],doors:[]})),bt.forEach((s,r)=>{let o=new yt,l=i.includes(r),c={x:0,z:0,i:r},h=this.areas.length,u=this.boxes.length,f=this.doors.length;if(o.position.set(s.x,0,s.z),o.rotation.y=s.rot,this.parts.push(o),this.group.add(o),this.openFront(r,l),this.entrance(o,c,r,n(r)),l)for(let d of s.shops)this.shop(o,{x:d.x-d.side*dn.x,z:d.dz,i:r},d.side,vm[(r*2+(d.side+1)/2)%3],e);for(let d=h;d<this.areas.length;d++)this.local[r].areas.push(this.areas[d]),this.areas[d]=zl(s,this.areas[d]);for(let d=u;d<this.boxes.length;d++)this.boxes[d]=zl(s,this.boxes[d]);for(let d=f;d<this.doors.length;d++){let m=this.doors[d];m.frame=s,m.lx=m.x,m.lz=m.z,[m.x,m.z]=De(s,m.lx,m.lz),this.local[r].doors.push(m)}})}hint(t){return ye(256,70,(e,n,i)=>{e.fillStyle="rgba(18,44,40,.88)",e.beginPath(),e.roundRect(2,2,n-4,i-4,33),e.fill(),e.fillStyle="#ffe6bd",e.font="700 36px Onest, Arial, sans-serif",e.textAlign="center",e.textBaseline="middle",e.fillText(t,n/2,i/2+2)})}openFront(t,e){if(we){this.openPodium(t,e);return}let n=bt[t],i=new ft().makeScale(0,0,0),s=new ft,r=new D,o=(c,h)=>Math.abs(c)<4.5-h||e&&Math.abs(c)>6+h&&Math.abs(c)<12-h,l=Math.min(20,(n.L||24)-1);for(let c of this.towers[t]?this.towers[t].children:[]){if(!c.isInstancedMesh||!/solid|glass/.test(c.name))continue;let h=c.instanceMatrix.array,u=0;for(let f=0;f<c.count;f++){c.getMatrixAt(f,s),r.setFromMatrixPosition(s);let[d,m]=ue(n,r.x,r.z),_=Math.hypot(h[f*16],h[f*16+2]),x=Math.hypot(h[f*16+8],h[f*16+10]);if(r.y>2.7||m<9.4||m>10.7||Math.abs(d)>13)continue;let y=Math.abs(_)>l&&Math.abs(x)>1,w=Math.abs(_)>l&&!y,R=c.name==="glass"&&o(d,.1),A=c.name==="solid"&&Math.abs(_)<.12&&o(d,.1);(y||w||R||A)&&(c.setMatrixAt(f,i),u++)}if(c.name==="solid")for(let f=0;f<c.count;f++){let d=f*16,m=h[d+5],_=h[d+13]-m/2,[x,y]=ue(n,h[d+12],h[d+14]),w=Math.abs(x)-Math.hypot(h[d],h[d+2])/2;if(m<20||_>2||w>12||y<-4.5||y>10.7||Math.hypot(h[d+8],h[d+10])>18)continue;let R=h[d+13]+m/2,A=3.42;h[d+5]=R-A,h[d+13]=(R+A)/2,u++}u&&(c.instanceMatrix.needsUpdate=!0)}}openPodium(t,e){let n=bt[t],i=new ft,s=new D,r=new this.glass.color.constructor,o=[{x:0,h:4.4,z:ps}].concat(e?n.shops.map(l=>({x:l.x,h:dn.hx,z:ps+l.dz})):[]);for(let l of this.towers[t]?this.towers[t].children:[]){if(!l.isInstancedMesh||!/solid|glass/.test(l.name))continue;let c=[],h=[],u=f=>{l.setMatrixAt(f,i.makeScale(0,0,0)),c.push(f)};for(let f=0;f<l.count;f++){l.getMatrixAt(f,i);let d=i.elements,m=Math.hypot(d[0],d[2]);if(s.setFromMatrixPosition(i),!m||s.y>2.7||Math.abs((d[0]*Math.cos(n.rot)-d[2]*Math.sin(n.rot))/m)<.999)continue;let[_,x]=ue(n,s.x,s.z);if(Math.hypot(d[4],d[5],d[6])<.05)continue;let w=o.find(R=>x>R.z-1.3&&x<R.z+.3&&Math.abs(_-R.x)<R.h+m/2-.02);w&&(m<2&&l.name==="solid"?Math.abs(_-w.x)<w.h&&u(f):h.push([f,_,x,m]))}for(let[f,d,m,_]of h){let x=[[d-_/2,d+_/2]];for(let w of o)m>w.z-1.3&&m<w.z+.3&&(x=x.flatMap(([R,A])=>[[R,Math.min(A,w.x-w.h)],[Math.max(R,w.x+w.h),A]]).filter(([R,A])=>A-R>.05));l.getMatrixAt(f,i);let y=i.elements.slice();l.instanceColor&&l.getColorAt(f,r),u(f);for(let[w,R]of x){let A=c.pop();if(A==null)break;i.fromArray(y);let E=(R-w)/_,[S,I]=De(n,(w+R)/2,m);for(let P of[0,1,2])i.elements[P]*=E;i.elements[12]=S,i.elements[14]=I,l.setMatrixAt(A,i),l.instanceColor&&l.setColorAt(A,r)}}(c.length||h.length)&&(l.instanceMatrix.needsUpdate=!0,l.instanceColor&&(l.instanceColor.needsUpdate=!0))}}wall(t,e,n,i,s,r,o){let l=new Ut(new oe(n-e,s-i),this.glass);l.position.set((e+n)/2,(i+s)/2,r),o.add(l)}front(t,e,n,i,s,r,o,l){let c=h=>Pn+h;for(let h of[n,i])e.box(ms,h,c(l/2),s,.1,l,.14);e.box(ms,(n+i)/2,c(l-.05),s,i-n,.1,.14);for(let h of[-1,1]){let u=h<0?n:r+o/2,f=h<0?r-o/2:i;e.box(ms,h<0?f:u,c(1.15),s,.09,2.3,.16).box(ms,(u+f)/2,c(.05),s,f-u,.1,.12);let d=Math.max(1,Math.round((f-u)/1.5));for(let m=1;m<d;m++)e.box(ms,u+(f-u)*m/d,c(l/2),s,.06,l,.1);this.wall(0,u,f,c(.1),c(l-.1),s,t)}e.box(ms,r,c(2.28),s,o+.1,.12,.2),this.wall(0,r-o/2,r+o/2,c(2.34),c(l-.1),s,t)}entrance(t,e,n,i){let s=new te,r=e.z+ps,o=e.z+ym,l=_=>Pn+_,c=2.75;this.front(t,s,e.x-4.4,e.x+4.4,r,e.x,2.2,2.5),this.front(t,s,e.x-4.4,e.x+4.4,o,e.x,2.2,2.5),s.lit(9211788,e.x,l(.005),(r+o)/2,8.8,.02,r-o).lit(15985369,e.x,l(c),(r+o)/2,8.8,.1,r-o+.2);for(let _ of[-1,1])s.lit(Ho,e.x+_*4.45,l(c/2),(r+o)/2,.1,c,r-o).light("box",16773071,e.x+_*2.4,l(c-.07),(r+o)/2,1.8,.03,.16);s.box(3751998,e.x,l(.02),r+.62,2.3,.03,.9).box(3751998,e.x,l(.03),r-.75,2.3,.03,1.1);for(let _ of[-1,1])s.lit(5982778,e.x+_*3.5,l(.25),(r+o)/2,.5,.5,.5).ball(6066002,e.x+_*3.5,l(.95),(r+o)/2,.75,.95,.75).ball(7185247,e.x+_*3.42,l(1.25),(r+o)/2+.08,.5,.6,.5);t.add(s.build(!1));let h=e.z+ec.z,u=e.x+bt[n].lobby;i&&t.add(this.bake(i,new ft().makeTranslation(u,Pn,h).multiply(new ft().makeScale(1,ec.k,1))));let f=new te;for(let _ of[-1,1]){let x=1.7+_*(u-e.x);x>.05&&f.lit(Ho,e.x+_*(4.35+x/2),l(1.45),o-.06,x,2.9,.1)}f.lit(Ho,e.x,l(2.72),o-.06,8.8,.45,.1),t.add(f.build(!1)),this.areas.push({x0:e.x-4.35,x1:e.x+4.35,z0:o,z1:r},{x0:u-5.85,x1:u+5.85,z0:h-5.35,z1:o}),this.add(t,{x:e.x,z:r,w:2.2,block:n,kind:"entrance"}),this.add(t,{x:e.x,z:o,w:2.2,block:n,kind:"lobby"});let d=(_,x,y,w)=>this.boxes.push({x:u+_,z:h+x,hx:y,hz:w});d(-5,.3,.85,2.5),d(-3.39,0,.6,.6),d(4.6,0,.2,1.65),d(-4.29,-4.9,.4,.4),d(5.3,-3.45,.32,.32);for(let _ of[-1,1])d(_*5.2,4.9,.35,.35),this.boxes.push({x:e.x+_*3.5,z:(r+o)/2,hx:.3,hz:.3});let m=Math.min(3.57,bt[n].L/2-.355);for(let _ of[-1,1])this.boxes.push({x:e.x+_*m,z:e.z+13.37,hx:.12,hz:.12})}shop(t,e,n,i,s){let r=new te,o=e.x+n*dn.x,l=o-dn.hx,c=o+dn.hx,h=e.z+ps,u=e.z+dn.back,f=S=>Pn+S,d=2.75,m=Mm[i],_=Math.abs(bt[e.i!=null?e.i:bt.indexOf(e)].x*7+n*13)+100,x=()=>(_=_*16807%2147483647)/2147483647;this.front(t,r,l,c,h,o,1.9,2.5);let y=(h+u)/2,w=h-u;r.lit(i==="cafe"?11106125:14276303,o,f(.005),y,dn.hx*2,.02,w).lit(16183782,o,f(d),y,dn.hx*2,.1,w+.2).lit(i==="cafe"?14268817:15789023,o,f(d/2),u,dn.hx*2,d,.1);for(let S of[-1,1])r.lit(Ho,o+S*dn.hx,f(d/2),y,.1,d,w);for(let S of[-1.6,.2,2])for(let I of[-1,1])r.light("box",16774102,o+I*1.3,f(d-.07),y+S,1.2,.03,.16);r.box(3751998,o,f(.02),h+.5,1.9,.03,.7).box(12038823,o,.1,e.z+11.78,2.6,.2,.56);let R=(S,I,P,z)=>this.boxes.push({x:S,z:I,hx:P,hz:z}),A=(S,I,P,z)=>{for(let V=0;V<4;V++){let j=.35+V*.5;r.lit(10124119,S,f(j),I,.42,.04,P);for(let Y=-P/2+.12;Y<P/2-.1;){let W=.12+x()*.14,U=.16+x()*.22;r.lit(m[Math.floor(x()*m.length)],S,f(j+.02+U/2),I+Y+W/2,.26,U,W*.9),Y+=W+.03}}r.lit(8217155,S+z*.2,f(1.1),I,.04,2.2,P),R(S,I,.24,P/2)};if(i==="cafe"){for(let[S,I]of[[-1.7,1.5],[1.7,1.5],[-1.7,-.5],[1.7,-.5]]){r.lit(15326406,o+S,f(.74),y+I,.8,.05,.8).lit(3817278,o+S,f(.37),y+I,.08,.72,.08).lit(16777215,o+S+.15,f(.81),y+I,.09,.09,.09),R(o+S,y+I,.42,.42);for(let P of[-1,1])r.lit(6044452,o+S,f(.45),y+I+P*.66,.42,.06,.42).lit(6044452,o+S,f(.75),y+I+P*.85,.42,.6,.05).lit(3811868,o+S,f(.22),y+I+P*.66,.34,.42,.34),R(o+S,y+I+P*.7,.2,.22)}for(let S=0;S<9;S++)r.lit(m[S%m.length],o-2+S*.5,f(1.75),u+.22,.22,.26,.2);r.lit(8215098,o,f(1.6),u+.22,4.6,.04,.3).lit(2107178,o+1.1,f(1.28),u+1.25,.6,.42,.45)}else{if(A(l+.36,y-.1,w-1.4,-1),A(c-.36,y-.1,w-1.4,1),i==="food"){r.lit(9071173,o+1.2,f(.45),y+.2,1,.9,1.5);for(let S=0;S<24;S++)r.lit(m[S%m.length],o+.84+S%4*.24,f(.97),y-.4+Math.floor(S/4)*.24,.2,.14,.2);R(o+1.2,y+.2,.52,.77)}for(let S=0;S<12;S++)r.lit(m[S%m.length],o-2+S*.36,f(1.7+S%2*.42),u+.2,.26,.3,.2);r.lit(10124119,o,f(1.53),u+.2,4.6,.04,.3).lit(10124119,o,f(1.95),u+.2,4.6,.04,.3)}r.lit(i==="cafe"?6962980:i==="food"?3107658:1867641,o,f(.5),u+1.25,3.4,1,.6).lit(16052196,o,f(1.02),u+1.25,3.5,.05,.7).lit(2239020,o-.9,f(1.16),u+1.25,.36,.24,.3),R(o,u+1.25,1.75,.36),t.add(r.build(!1));let E=ke(5,.44,ye(1024,90,(S,I,P)=>{S.fillStyle=bm[i],S.fillRect(0,0,I,P),S.fillStyle="#fff8ea",S.font="700 56px Onest, Arial, sans-serif",S.textBaseline="middle",S.fillText(s("shop."+i),30,P/2+3,640),S.font="500 32px Onest, Arial, sans-serif",S.globalAlpha=.85,S.textAlign="right",S.fillText(s("shop.example"),I-26,P/2+3,280)}),{basic:!0});E.position.set(o,3.02,e.z+11.07),E.userData.window=1,t.add(E),this.areas.push({x0:l+.05,x1:c-.05,z0:u+.05,z1:h}),this.add(t,{x:o,z:h,w:1.9,block:e.i!=null?e.i:bt.indexOf(e),kind:"shop",shop:i})}add(t,e){let n=new nc(e,this.glass);t.add(n.group),this.doors.push(n)}bake(t,e){let n=new Map,i=new yt,s=new ft;t.updateMatrixWorld(!0),t.traverse(l=>{if(!l.isMesh||!l.visible)return;let c=l.isInstancedMesh?l.count:1,h=l.material.map||null;for(let u=0;u<c;u++){if(l.isInstancedMesh?(l.getMatrixAt(u,s),s.premultiply(l.matrixWorld)):s.copy(l.matrixWorld),s.elements[14]>5.75||s.elements[13]>3.3&&Math.abs(s.elements[0])>11)continue;let f=l.geometry.uuid+(h?h.uuid:"")+(l.material.transparent?"t":"");n.has(f)||n.set(f,{o:l,map:h,list:[]}),n.get(f).list.push([e.clone().multiply(s),l.isInstancedMesh&&l.instanceColor?[l.instanceColor.getX(u),l.instanceColor.getY(u),l.instanceColor.getZ(u)]:l.material.color])}});let r=new te;r.lit(16247766,0,3.36,0,12,.08,12),n.forEach(({o:l,map:c,list:h})=>{let u=new Ce(Bl(l.geometry),new Dt({map:c,vertexColors:!0,transparent:l.material.transparent,opacity:l.material.opacity,side:l.material.side}),h.length),f=new(this.Color||(this.Color=u.material.color.constructor));h.forEach(([d,m],_)=>{u.setMatrixAt(_,d),Array.isArray(m)?f.setRGB(...m):f.copy(m),u.setColorAt(_,f)}),u.frustumCulled=!1,i.add(u)});let o=r.build(!1);return o.applyMatrix4(e),i.add(o),i}y(t,e){for(let n=0;n<bt.length;n++){let i=bt[n],[s,r]=ue(i,t,e);if(this.local[n].areas.some(o=>s>o.x0-.1&&s<o.x1+.1&&r>o.z0-.1&&r<o.z1+.1))return Pn;if(Math.abs(s)<5&&r>ps&&r<12.8)return Pn*Math.min(1,Math.max(0,(12.75-r)/1.2));if(this.local[n].doors.some(o=>o.kind==="shop"))for(let o of i.shops){let l=r-o.dz;if(Math.abs(s-o.x)<1.3&&l>ps&&l<12.1)return Pn*Math.min(1,(12.1-l)/.7)}}return 0}free(t,e,n){let i=bt.findIndex((l,c)=>{let[h,u]=ue(l,t,e);return we?this.local[c].areas.some(f=>h>f.x0-n&&h<f.x1+n&&u>f.z0-n&&u<f.z1+n+1.2):Math.abs(h)<14.5+n&&Math.abs(u)<11.2+n});if(i<0)return null;let[s,r]=ue(bt[i],t,e),o=this.local[i];for(let l of o.doors)if(Math.abs(s-l.lx)<l.w/2-n*.75){let c=l.kind==="lobby"?.5:1.1;if(r>l.lz-.5&&r<l.lz+c&&(l.pass||Math.abs(r-l.lz)>n+.05))return!0}return o.areas.some(l=>s>l.x0+n&&s<l.x1-n&&r>l.z0+n&&r<l.z1-n)?!0:we&&!o.areas.some(l=>s>l.x0-n&&s<l.x1+n&&r>l.z0-n&&r<l.z1+n)?null:!1}roomAt(t,e){let n=0;for(let i=0;i<bt.length;i++){let[s,r]=ue(bt[i],t,e),o=this.local[i].areas,l=o.findIndex(c=>s>c.x0&&s<c.x1&&r>c.z0&&r<c.z1);if(l>=0)return n+l;n+=o.length}return null}exitAt(t,e){for(let n=0;n<bt.length;n++){let[i,s]=ue(bt[n],t,e),r=i-bt[n].lobby,o=s-ec.z;if(o<-3.7&&o>-6&&Math.abs(r)<2.7)return{block:n,kind:"lift"};if(o<-4&&o>-6&&r>=2.7&&r<5.9)return{block:n,kind:"stairs"}}return null}update(t,e,n,i){this.parts.forEach((r,o)=>{r.visible=!this.towers[o]||this.towers[o].visible});for(let r of this.doors)r.update(t,e);let s=null;if(n)for(let r of this.doors){let o=Math.hypot(n.x-r.x,n.z-r.z);r.kind!=="lobby"&&o<5&&(!s||o<s.e)&&(s={d:r,e:o,out:(r.frame?ue(r.frame,n.x,n.z)[1]:n.z)<r.lz})}if(this.hintMesh.visible=!!s&&s.e>.9,this.hintMesh.visible){let r=s.d,[o,l]=r.frame?De(r.frame,r.lx,r.lz+(s.out?-.14:.14)):[r.x,r.z+(s.out?-.14:.14)];this.hintMesh.position.set(o,Pn+2.29,l),this.hintMesh.rotation.y=(r.frame?r.frame.rot:0)+(s.out?Math.PI:0);let c=s.out?this.hintOut:this.hintIn;this.hintMesh.material.map!==c&&(this.hintMesh.material.map=c)}}state(){return this.doors.map(t=>({block:"ABC"[t.block],kind:t.kind,shop:t.shop||null,x:+t.x.toFixed(2),z:+t.z.toFixed(2),open:+t.open.toFixed(2)}))}};var Ii=window.RT&&window.RT.site||null,ic="/img/rich/models/",Sm=["sonata","hiace","bus","tucson","octavia","vestasw"];async function wm(a){let{scene:t,camera:e,mobile:n,reduced:i,t:s}=a,r=new yt;r.name="city",t.add(r);let o=new vo;o.setMeshoptDecoder(Le),o.register(g=>(g.textureLoader=new vi(g.options.manager),{name:"img-textures"}));let l=!1,c={n:0},h=async g=>{let p=await fetch(ic+g);if(!p.ok)throw new Error(g+" "+p.status);let b=await p.arrayBuffer();return c.n+=b.byteLength,o.parseAsync(b,ic)},u=bt.map((g,p)=>a.tour(p)),f=a.amenities(),d={field:f.includes("football_field")&&!!gt,play:f.includes("playground")&&!!Rt},m=u.map((g,p)=>g&&g.parkingUnderground===!0&&g.parkingEntranceSide?Object.assign({i:p,side:g.parkingEntranceSide},Ao(p,g.parkingEntranceSide)):null).filter(g=>g&&g.len).filter((g,p)=>!Ii||p===0),_=bt.filter((g,p)=>u[p]&&u[p].groundFloorCommercial===!0),x=m.map(g=>{let p=g.len+3;return{x:g.x+g.dx*p/2-g.dx,z:g.z+g.dz*p/2-g.dz,hx:g.dx?p/2:hn/2+1,hz:g.dz?p/2:hn/2+1}});d.field&&x.push({...gt,hx:gt.hx+1.4,hz:gt.hz+1.2}),d.play&&x.push({...Rt,hx:Rt.hx+1,hz:Rt.hz+1}),x.push({x:qt.x,z:qt.z,hx:4,hz:2.2}),a.clear(x);let y=Th(m,s);r.add(y.group),d.field&&r.add(Sh()),d.play&&r.add(wh());let w=new Go({scene:t,t:s,lobby:a.lobby||(()=>null),shops:bt.map((g,p)=>p).filter(g=>_.includes(bt[g]))});r.add(w.group);let R=new Eo,A=[],E=new nn(.1,10,8);for(let g of y.lamps){let p=(v,M,T,C)=>{let L=new Ut(E,new Dt);return L.position.set(v,M,T),L.userData.c=new pt(C),r.add(L),A.push(L),L},b=g.x+(g.car>0?.13:-.13);["#ff2a1c","#ffb21a","#27e06a"].forEach((v,M)=>p(b,3.38-M*.28,g.z,v).userData.car=["red","yellow","green"][M]),p(g.x,2.36,g.z+g.walk*.1,"#ff2a1c").userData.walk=!1,p(g.x,2.13,g.z+g.walk*.1,"#27e06a").userData.walk=!0}let S={sonata:["#e9eaec","#17191c","#8c9298","#233a5e","#7c1f22","#b9b4a6"],hiace:["#f1f1ee","#e9edf0","#dfe3e0"],bus:["#2f7d5b","#2b6aa3"],elantra:["#e9eaec","#8c9298","#233a5e","#17191c"],tucson:["#f1f1ee","#5a6066","#1f3d63","#7c1f22"],octavia:["#e9eaec","#2c3a33","#8c9298","#17191c"],vesta:["#f1f1ee","#8c9298","#7c1f22"],vestasw:["#b9b4a6","#e9eaec","#4d5b50","#233a5e"],volvo:["#dfe3e0","#6d7f8c","#c9b98e"]},I=[],P=Ah(),z=new yt;r.add(z);let V=new Ro({ramps:m,lights:R}),j=n?"-low":"",Y={},W=ye(64,64,g=>{let p=g.createRadialGradient(32,32,4,32,32,32);p.addColorStop(0,"rgba(0,0,0,.62)"),p.addColorStop(.6,"rgba(0,0,0,.42)"),p.addColorStop(1,"rgba(0,0,0,0)"),g.fillStyle=p,g.fillRect(0,0,64,64)}),U=new oe(1,1);U.rotateX(-Math.PI/2);let B=new Dt({map:W,transparent:!0,depthWrite:!1}),$=new Dt({map:P,transparent:!0,depthWrite:!1,blending:mo,opacity:0}),K=ye(128,48,(g,p,b)=>{g.fillStyle="#ffd23c",g.fillRect(0,0,p,b),g.fillStyle="#141414",g.font="800 34px Onest, Arial, sans-serif",g.textAlign="center",g.textBaseline="middle",g.fillText(s("city.taxi"),p/2,b/2+2)}),lt={},ut=ye(512,80,(g,p,b)=>{g.fillStyle="#16211f",g.fillRect(0,0,p,b),g.fillStyle="#ffd98a",g.font="800 52px Onest, Arial, sans-serif",g.textAlign="center",g.textBaseline="middle",g.fillText(s("city.minibus"),p/2,b/2+3,p-30)});function ct(g,p,b,v){let M=Y[g].scene.clone(!0),T=[],C=new xe().setFromObject(M),L=C.getSize(new D),N=new yt,H=null,X=null;M.traverse(F=>{var q;if(/^wheel_/.test(F.name)&&(F.rotation.order="YXZ",T.push({node:F,front:F.name[6]==="f"})),!F.isMesh)return;F.castShadow=!1;let J=F.material.name;J==="paint"?F.material=lt[q=g+p]||(lt[q]=Object.assign(F.material.clone(),{color:new pt(p),roughness:.3,metalness:.15})):J==="rear"?F.material=H||(H=F.material.clone()):J==="front"&&(F.material=X||(X=F.material.clone()))}),N.add(M);let Q=new Ut(U,B);Q.scale.set(L.x*1.35,1,L.z*1.14),Q.position.y=.025,Q.renderOrder=1,N.add(Q);let tt=new Ut(U,$);tt.scale.set(4.4,1,10),tt.position.set(0,.05,L.z/2+4.4),tt.renderOrder=2,N.add(tt);let G=(F,J)=>[-1,1].map(q=>{let Z=new Ut(new oe(.55,.4),new Dt({map:P,color:J,transparent:!0,depthWrite:!1,blending:mo,opacity:0}));return Z.position.set(q*L.x*.36,L.y*.42,F),F<0&&(Z.rotation.y=Math.PI),N.add(Z),Z}),k=G(L.z/2+.03,"#fff3d8"),it=G(-L.z/2-.03,"#ff2a1a");if(b){let F=new te,J=new yt;F.box(1710618,0,0,0,.62,.05,.24),J.add(F.build(!1));for(let q of[0,Math.PI]){let Z=ke(.56,.2,K,{basic:!0});Z.rotation.y=q,Z.position.set(0,.13,q?-.08:.08),J.add(Z)}J.position.set(0,L.y+.02,-.15),N.add(J)}if(g==="hiace"){let F=ke(.95,.15,ut,{basic:!0});F.position.set(0,L.y*.885,L.z*.318),F.rotation.x=-.55,N.add(F)}return(v||z).add(N),{outer:N,wheels:T,length:L.z,half:L.x/2,mats:{rear:H,front:X},head:k,tail:it}}let nt=Promise.all((n?Sm:Object.keys(S)).map(async g=>{Y[g]=await h("car-"+g+j+".glb")})).then(()=>{if(l)return;let g={s:"sonata",t:"sonata",h:"hiace",b:"bus",e:"elantra",u:"tucson",o:"octavia",v:"vesta",w:"vestasw",x:"volvo"},p=n?["b0","u0","h0","t0","w0","o0"]:["b0","u0","v0","t0","h0","e0","o0","s0","x0","w1","u2","v1"];p.forEach((b,v)=>{let M=b[0]==="t",T=g[b[0]],C=ct(T,M?"#f4b81c":S[T][+b[1]],M),L=v%2?1:-1,N=T==="hiace"||T==="bus";V.add(C.outer,C.wheels,C.length,L,V.loops[L].length/Math.ceil(p.length/2)*(v>>1)+Math.random()*12+30,null),Object.assign(V.cars[V.cars.length-1],C,{transit:N,half:T==="bus"?1.3:1})}),i&&V.cars.forEach(b=>{b.v=0,V.place(b,.016)}),a.hideCars()}),kt=a.trees.filter(([g,p])=>!x.some(b=>Math.abs(g-b.x)<b.hx&&Math.abs(p-b.z)<b.hz)).map(([g,p])=>({x:g,z:p,r:.28}));for(let g of y.lamps)kt.push({x:g.x,z:g.z,r:.12});if(!Ii){for(let g of[-1,1])for(let p=0;p<3;p++)kt.push({x:g*(19+p*6),z:26.05,r:1.6});for(let g of[-1,1])for(let p of[16.3,24.3,32.3])kt.push({x:g*12.2,z:p,r:.5},{x:g*13.8,z:p,r:.5})}let Tt=Ii?Ii.lawns.map(g=>{let p=Ii.bbox(g.ring);return{x:(p.x0+p.x1)/2,z:(p.z0+p.z1)/2,hx:(p.x1-p.x0)/2,hz:(p.z1-p.z0)/2}}):[];if(!Ii)for(let g of[-1,1])Tt.push({x:g*60,z:2,hx:4.5,hz:34.5},{x:g*20,z:-9,hx:4.5,hz:22},{x:g*41,z:-29,hx:14.5,hz:4.5},{x:g*26,z:20,hx:9,hz:4},{x:g*26,z:32,hx:9,hz:4},{x:g*49,z:20,hx:5.5,hz:4},{x:g*49,z:32,hx:5.5,hz:4},{x:g*6,z:1,hx:4,hz:5});let It=new Co({lawns:Tt,field:d.field,play:d.play,ramps:m,solid:kt}),Gt=[{x:qt.x,z:qt.z-.55,hx:2.1,hz:.1}];if(d.field){Gt.push({x:gt.x,z:gt.z-gt.hz-.2,hx:gt.hx,hz:.08});for(let g of[-1,1])Gt.push({x:gt.x+g*gt.hx*.6,z:gt.z+gt.hz+.2,hx:gt.hx*.4,hz:.08},{x:gt.x+g*gt.hx,z:gt.z,hx:.08,hz:gt.hz})}d.play&&Gt.push({x:Rt.x-6.5,z:Rt.z-2.5,hx:.95,hz:.95});for(let g of m)for(let p of[-1,1])Gt.push({x:g.x+g.dx*g.len/2+Math.abs(g.dz)*p*(hn/2+.15),z:g.z+g.dz*g.len/2+Math.abs(g.dx)*p*(hn/2+.15),hx:g.dx?g.len/2:.2,hz:g.dz?g.len/2:.2});let Vt=[],He={},At=null,de=null,Ge=null,jn=(async()=>{let g=await(await fetch(ic+"people.json")).json();if(l)return;let p=n?g.filter(F=>F.phone):g,b={};if(await Promise.all(p.map(async F=>{b[F.id]=await h(F.id+j+".glb")})),l)return;let v=p.filter(F=>!F.child),M=p.filter(F=>F.child),T=0,C=0,L=[[1,1,1],[.95,.62,.5],[.55,.72,.95],[.62,.85,.6],[.9,.82,.55],[.6,.55,.62]],N={},H=F=>J=>{let q=J.clone();return q.onBeforeCompile=Z=>{Z.uniforms.cloth={value:new pt().setRGB(...F)},Z.fragmentShader=`uniform vec3 cloth;
`+Z.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
 if(vMapUv.x<.5&&vMapUv.y>.5)diffuseColor.rgb*=cloth;`)},q.customProgramCacheKey=()=>"cloth",q},X=F=>{let J=N[F.id]=(N[F.id]??-1)+1,q=new Io(b[F.id],Object.assign({},F,{tint:H(L[J%L.length])}));r.add(q.obj),Vt.push(q);let Z=new Ut(U,B);return Z.scale.set(.62*F.height/1.7,1,.62*F.height/1.7),Z.position.y=.03,Z.renderOrder=1,q.obj.add(Z),q.still=i,q},Q=()=>X(v[T++%v.length]),tt=()=>X(M[C++%M.length]);At=new Po({rooms:w,nav:It,lights:R,shops:_.length>0,visitor:()=>zt.on?zt:null,busy:F=>V.onZebra(F),bus:()=>{let F=V.atStop();if(!F)return null;let J=F.obj.position;return{x:J.x-(F.length>8?.35:.4),z:J.z-F.half-.15,left:F.stand}}});let G=n?{walk:6,ball:4,play:2,sit:1,pram:1}:{walk:17,ball:8,play:5,sit:4,pram:2};for(let F=0;F<G.walk;F++){let J=At.add(Q());F<(n?1:3)&&(J.at=J.to=At.places.find(q=>q.kind==="stop"),J.x=J.at.x-1.1+F*.9,J.z=J.at.z+F%2*.5,J.yaw=0,J.waits=60+F*20)}for(let F=0;F<G.pram;F++)At.add(Q(),{push:!0}).obj.add(Pi());let k=Nt.z-2.1,it=d.play&&!Ii?[[Rt.x-8.5,Rt.z+7.1,Math.PI],[Rt.x+1.5,Rt.z+7.1,Math.PI],[-18,k,Math.PI],[qt.x,qt.z,0]]:[[-18,k,Math.PI],[qt.x,qt.z,0],[18,k,Math.PI],[-52,k,Math.PI]];for(let F=0;F<G.sit;F++){let J=Q(),[q,Z,st]=it[F];J.sit=!0,J.x=q+.35,J.z=Z+Math.cos(st)*.02,J.y=F<2&&d.play?.1:.06,J.yaw=st,J.play(F%2?"Sitting_Talking_Loop":"Sitting_Idle_Loop"),J.obj.children[J.obj.children.length-1].visible=!1}if(d.field){let F=new Ut(new nn(.11,18,12),new $e({map:ye(128,64,q=>{q.fillStyle="#fafafa",q.fillRect(0,0,128,64),q.fillStyle="#1b1b1b";for(let Z=0;Z<12;Z++)q.beginPath(),q.arc(Z*37%128,Z*23%64,6,0,7),q.fill()}),roughness:.6}));r.add(F),He.ball=F;let J=[];for(let q=0;q<G.ball;q++)J.push(tt());de=new Lo(J,F)}if(d.play){let F=[-1.1,1.1].map(q=>{let Z=new yt,st=new te;Z.position.set(5.5+q,2.5,-4.2);for(let xt of[-.24,.24])st.cyl(5857375,xt,-.98,0,.025,1.95,.025);st.box(3095098,0,-1.95,0,.56,.05,.26),Z.add(st.build(!1));let ot=new yt;return ot.position.set(Rt.x,0,Rt.z),ot.add(Z),r.add(ot),Z}),J=[];for(let q=0;q<G.play;q++)J.push(tt());Ge=new Do(J,F),Ge.still=i}V.people=null,a.hidePeople(),i&&Un(.4,!0)})().catch(g=>{He.error=String(g)});function Pi(){let g=new te,p=new yt;g.box(2837594,0,.66,.72,.42,.26,.72).box(2375756,0,.93,.98,.42,.36,.26,0,.5).cyl(10134949,0,.98,.28,.03,.5,.03,0,0,Math.PI/2);for(let b of[-.2,.2]){g.box(10134949,b,.66,.5,.03,.03,.8,0,.7).box(10134949,b,.36,.72,.03,.03,.75,0,-.5);for(let v of[.42,1.02])g.cyl(1842976,b*1.1,.12,v,.24,.05,.24,0,0,Math.PI/2)}return p.add(g.build(!1)),p}let Qn=a.ui,zt=new No({rooms:w,camera:e,canvas:a.canvas,circles:kt,boxes:Gt,cars:()=>V.cars,pad:Qn.pad,still:i,onchange:g=>{a.walking(g),Qn.change(g)},ondoor:g=>Qn.door(g),enter:g=>{let p=zt.exit;zt.stop(),p&&a.enterFrom(p.block,p.kind)}});Gt.push(...w.boxes);let Li=0,Ln=[],Dn=g=>(At?At.onZebra(g):!1)||zt.on&&Math.abs(zt.x)<3&&Math.abs(zt.z*g-wt.z)<7,Nn=[];r.traverse(g=>{g.userData.window&&Nn.push(g.material)});function Un(g,p){let b=a.night();for(let v of A){let M=v.userData,T=M.car?M.car===R.cars:M.walk===R.walk;v.material.color.copy(M.c).multiplyScalar(T?1:.13)}$.opacity=.75*b;for(let v of V.cars)v.head.forEach(M=>{M.material.opacity=Math.max(0,b*1.2-.1)}),v.tail.forEach(M=>{M.material.opacity=Math.max(b*.5,v.brake?.95:0)}),v.mats.rear&&v.mats.rear.emissive.setRGB(b*.35+v.brake*.9,.01,.01),v.mats.front&&v.mats.front.emissive.setScalar(.1+b*1.4);for(let v of Nn)v.color.setScalar(.92-.12*b);if(Ln.length=0,zt.on&&Ln.push({x:zt.x,z:zt.z,near:1.6}),At)for(let v of At.list)!v.hidden&&v.phase&&Ln.push({x:v.x,z:v.z,near:2.1});if(w.update(g,Ln,zt.on?zt:null),!(i&&!p)){Li+=g,R.update(g),i||V.update(g,Dn),At&&At.update(g),de&&de.update(g),Ge&&Ge.update(g,Li);for(let v of Vt)v.obj.visible&&v.draw(g,e.position)}}let tn=0,zn=0,ti=0,Te=0,We={cars:0,people:0};function gs(){Te++;let g=Te===1?.55:.25,p=v=>{r.remove(v),z.remove(v)};if(At)for(let v of At.list.splice(Math.max(4,Math.round(At.list.length*g))))p(v.obj),Vt.splice(Vt.indexOf(v),1),v.mixer.stopAllAction();let b=V.cars;for(let v=b.length-1;v>=0&&b.length>Math.max(4,Math.round(We.cars*g));v--)!b[v].plan&&b[v].wish==null&&!b[v].stand&&(p(b[v].obj),b.splice(v,1))}function ei(){let g=performance.now(),p=g-tn;tn=g,!(i||a.quality==="high"||Te>1||!Vt.length||p>2e3||document.hidden)&&(We.cars=Math.max(We.cars,V.cars.length),We.people=Math.max(We.people,Vt.length),ti++,p>60&&zn++,ti>=40&&(zn>28&&gs(),ti=zn=0))}return{root:r,walk:zt,traffic:V,people:()=>At,ready:Promise.all([nt,jn]),frame(g,p){l||(p&&ei(),g=Math.min(g,.1),Un(g),zt.on&&zt.update(g))},garage:g=>Y.sonata&&Y.hiace&&!l?Vh({makeCar:ct,paints:S,t:s,kinds:Object.keys(Y).filter(p=>p!=="bus"&&p!=="hiace")},Object.assign({phone:n,still:i},g)):null,rooms:w,blocks:bt.map(g=>({x:g.x,z:g.z,rot:g.rot,code:g.code})),road:wt,toWorld:(g,p,b)=>De(bt[g],p,b),toLocal:(g,p,b)=>ue(bt[g],p,b),startWalk(g){let p=bt[g]||bt[1],[b,v]=De(p,0,18.6);zt.start(b,v,p.rot)},state:()=>({cars:V.cars.length,people:Vt.length,placed:{cars:Math.max(We.cars,V.cars.length),people:Math.max(We.people,Vt.length)},level:Te,shown:Vt.filter(g=>g.obj.visible).length,football:!!r.getObjectByName("football"),playground:!!r.getObjectByName("playground"),shops:_.map(g=>g.code),ramps:m.map(g=>({block:bt[g.i].code,side:g.side,x:g.x,z:g.z})),goals:de&&de.goals||0,visits:V.cars.reduce((g,p)=>g+p.visits,0),transit:V.cars.filter(g=>g.transit).length,riding:At?At.list.filter(g=>g.riding).length:0,modelBytes:c.n,walking:zt.on,at:zt.on?{x:zt.x,z:zt.z,y:e.position.y,yaw:zt.yaw}:null,lights:R.cars,error:He.error||null}),dispose(){l=!0,zt.dispose(),t.remove(r),r.traverse(g=>{g.geometry&&g.geometry.dispose();let p=g.material;p&&(Array.isArray(p)?p:[p]).forEach(b=>{b.map&&b.map.dispose(),b.dispose()}),g.skeleton&&g.skeleton.dispose()})}}}window.RichCity={start:wm,makeFlat:Oh};})();
