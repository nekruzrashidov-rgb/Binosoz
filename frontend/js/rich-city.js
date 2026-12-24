/* Living city of the 3D tour. Built from frontend/tools/tour-city (npm ci && npm run build) — do not edit. Three.js r180 (MIT), meshoptimizer decoder (MIT). */
(()=>{var Si=0,cc=1,Ps=2;var Oo=1,Fr=2;var zo=100;var Bo=204,ko=205;var ta=0,ea=1,na=2,rs=3,ia=4,sa=5,ra=6,oa=7,aa=0;var Vo="attached",hc="detached",la=300;var cn=1e3,Wn=1001,os=1002,wi=1003,ca=1004;var ha=1005;var Oi=1006,ua=1007;var Ls=1008;var fa=1009;var Or=1015;var da=1023;var uc=1028;var zr=2200,Br=2201,fc=2202,Yn=2300,Zn=2301,hr=2302,Xn=2400,qn=2401,as=2402,kr=2500,dc=2501,pa=0,Ds=1,zi=2;var ma=0;var ga="",Nt="srgb",me="srgb-linear",Ho="linear",ur="srgb";var Gn=7680;var Go=519;var fr=35044;var An=2e3,dr=2001;var En=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let s=i.indexOf(e);s!==-1&&i.splice(s,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let s=0,r=i.length;s<r;s++)i[s].call(this,t);t.target=null}}},jt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],bl=1234567,es=Math.PI/180,Ti=180/Math.PI;function Se(){let c=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(jt[c&255]+jt[c>>8&255]+jt[c>>16&255]+jt[c>>24&255]+"-"+jt[t&255]+jt[t>>8&255]+"-"+jt[t>>16&15|64]+jt[t>>24&255]+"-"+jt[e&63|128]+jt[e>>8&255]+"-"+jt[e>>16&255]+jt[e>>24&255]+jt[n&255]+jt[n>>8&255]+jt[n>>16&255]+jt[n>>24&255]).toLowerCase()}function pt(c,t,e){return Math.max(t,Math.min(e,c))}function xa(c,t){return(c%t+t)%t}function $c(c,t,e,n,i){return n+(c-t)*(i-n)/(e-t)}function jc(c,t,e){return c!==t?(e-c)/(t-c):0}function ns(c,t,e){return(1-e)*c+e*t}function Qc(c,t,e,n){return ns(c,t,1-Math.exp(-e*n))}function th(c,t=1){return t-Math.abs(xa(c,t*2)-t)}function eh(c,t,e){return c<=t?0:c>=e?1:(c=(c-t)/(e-t),c*c*(3-2*c))}function nh(c,t,e){return c<=t?0:c>=e?1:(c=(c-t)/(e-t),c*c*c*(c*(c*6-15)+10))}function ih(c,t){return c+Math.floor(Math.random()*(t-c+1))}function sh(c,t){return c+Math.random()*(t-c)}function rh(c){return c*(.5-Math.random())}function oh(c){c!==void 0&&(bl=c);let t=bl+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function ah(c){return c*es}function lh(c){return c*Ti}function ch(c){return(c&c-1)===0&&c!==0}function hh(c){return Math.pow(2,Math.ceil(Math.log(c)/Math.LN2))}function uh(c){return Math.pow(2,Math.floor(Math.log(c)/Math.LN2))}function fh(c,t,e,n,i){let s=Math.cos,r=Math.sin,o=s(e/2),a=r(e/2),l=s((t+n)/2),h=r((t+n)/2),u=s((t-n)/2),f=r((t-n)/2),d=s((n-t)/2),p=r((n-t)/2);switch(i){case"XYX":c.set(o*h,a*u,a*f,o*l);break;case"YZY":c.set(a*f,o*h,a*u,o*l);break;case"ZXZ":c.set(a*u,a*f,o*h,o*l);break;case"XZX":c.set(o*h,a*p,a*d,o*l);break;case"YXY":c.set(a*d,o*h,a*p,o*l);break;case"ZYZ":c.set(a*p,a*d,o*h,o*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Fe(c,t){switch(t.constructor){case Float32Array:return c;case Uint32Array:return c/4294967295;case Uint16Array:return c/65535;case Uint8Array:return c/255;case Int32Array:return Math.max(c/2147483647,-1);case Int16Array:return Math.max(c/32767,-1);case Int8Array:return Math.max(c/127,-1);default:throw new Error("Invalid component type.")}}function bt(c,t){switch(t.constructor){case Float32Array:return c;case Uint32Array:return Math.round(c*4294967295);case Uint16Array:return Math.round(c*65535);case Uint8Array:return Math.round(c*255);case Int32Array:return Math.round(c*2147483647);case Int16Array:return Math.round(c*32767);case Int8Array:return Math.round(c*127);default:throw new Error("Invalid component type.")}}var _a={DEG2RAD:es,RAD2DEG:Ti,generateUUID:Se,clamp:pt,euclideanModulo:xa,mapLinear:$c,inverseLerp:jc,lerp:ns,damp:Qc,pingpong:th,smoothstep:eh,smootherstep:nh,randInt:ih,randFloat:sh,randFloatSpread:rh,seededRandom:oh,degToRad:ah,radToDeg:lh,isPowerOfTwo:ch,ceilPowerOfTwo:hh,floorPowerOfTwo:uh,setQuaternionFromProperEuler:fh,normalize:bt,denormalize:Fe},st=class c{constructor(t=0,e=0){c.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=pt(this.x,t.x,e.x),this.y=pt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=pt(this.x,t,e),this.y=pt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(pt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(pt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),s=this.x-t.x,r=this.y-t.y;return this.x=s*n-r*i+t.x,this.y=s*i+r*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Bt=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,s,r,o){let a=n[i+0],l=n[i+1],h=n[i+2],u=n[i+3],f=s[r+0],d=s[r+1],p=s[r+2],y=s[r+3];if(o===0){t[e+0]=a,t[e+1]=l,t[e+2]=h,t[e+3]=u;return}if(o===1){t[e+0]=f,t[e+1]=d,t[e+2]=p,t[e+3]=y;return}if(u!==y||a!==f||l!==d||h!==p){let g=1-o,M=a*f+l*d+h*p+u*y,A=M>=0?1:-1,R=1-M*M;if(R>Number.EPSILON){let C=Math.sqrt(R),S=Math.atan2(C,M*A);g=Math.sin(g*S)/C,o=Math.sin(o*S)/C}let T=o*A;if(a=a*g+f*T,l=l*g+d*T,h=h*g+p*T,u=u*g+y*T,g===1-o){let C=1/Math.sqrt(a*a+l*l+h*h+u*u);a*=C,l*=C,h*=C,u*=C}}t[e]=a,t[e+1]=l,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,s,r){let o=n[i],a=n[i+1],l=n[i+2],h=n[i+3],u=s[r],f=s[r+1],d=s[r+2],p=s[r+3];return t[e]=o*p+h*u+a*d-l*f,t[e+1]=a*p+h*f+l*u-o*d,t[e+2]=l*p+h*d+o*f-a*u,t[e+3]=h*p-o*u-a*f-l*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,s=t._z,r=t._order,o=Math.cos,a=Math.sin,l=o(n/2),h=o(i/2),u=o(s/2),f=a(n/2),d=a(i/2),p=a(s/2);switch(r){case"XYZ":this._x=f*h*u+l*d*p,this._y=l*d*u-f*h*p,this._z=l*h*p+f*d*u,this._w=l*h*u-f*d*p;break;case"YXZ":this._x=f*h*u+l*d*p,this._y=l*d*u-f*h*p,this._z=l*h*p-f*d*u,this._w=l*h*u+f*d*p;break;case"ZXY":this._x=f*h*u-l*d*p,this._y=l*d*u+f*h*p,this._z=l*h*p+f*d*u,this._w=l*h*u-f*d*p;break;case"ZYX":this._x=f*h*u-l*d*p,this._y=l*d*u+f*h*p,this._z=l*h*p-f*d*u,this._w=l*h*u+f*d*p;break;case"YZX":this._x=f*h*u+l*d*p,this._y=l*d*u+f*h*p,this._z=l*h*p-f*d*u,this._w=l*h*u-f*d*p;break;case"XZY":this._x=f*h*u-l*d*p,this._y=l*d*u-f*h*p,this._z=l*h*p+f*d*u,this._w=l*h*u+f*d*p;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],s=e[8],r=e[1],o=e[5],a=e[9],l=e[2],h=e[6],u=e[10],f=n+o+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-a)*d,this._y=(s-l)*d,this._z=(r-i)*d}else if(n>o&&n>u){let d=2*Math.sqrt(1+n-o-u);this._w=(h-a)/d,this._x=.25*d,this._y=(i+r)/d,this._z=(s+l)/d}else if(o>u){let d=2*Math.sqrt(1+o-n-u);this._w=(s-l)/d,this._x=(i+r)/d,this._y=.25*d,this._z=(a+h)/d}else{let d=2*Math.sqrt(1+u-n-o);this._w=(r-i)/d,this._x=(s+l)/d,this._y=(a+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(pt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,s=t._z,r=t._w,o=e._x,a=e._y,l=e._z,h=e._w;return this._x=n*h+r*o+i*l-s*a,this._y=i*h+r*a+s*o-n*l,this._z=s*h+r*l+n*a-i*o,this._w=r*h-n*o-i*a-s*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,i=this._y,s=this._z,r=this._w,o=r*t._w+n*t._x+i*t._y+s*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=r,this._x=n,this._y=i,this._z=s,this;let a=1-o*o;if(a<=Number.EPSILON){let d=1-e;return this._w=d*r+e*this._w,this._x=d*n+e*this._x,this._y=d*i+e*this._y,this._z=d*s+e*this._z,this.normalize(),this}let l=Math.sqrt(a),h=Math.atan2(l,o),u=Math.sin((1-e)*h)/l,f=Math.sin(e*h)/l;return this._w=r*u+this._w*f,this._x=n*u+this._x*f,this._y=i*u+this._y*f,this._z=s*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},I=class c{constructor(t=0,e=0,n=0){c.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Sl.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Sl.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6]*i,this.y=s[1]*e+s[4]*n+s[7]*i,this.z=s[2]*e+s[5]*n+s[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,s=t.elements,r=1/(s[3]*e+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*e+s[4]*n+s[8]*i+s[12])*r,this.y=(s[1]*e+s[5]*n+s[9]*i+s[13])*r,this.z=(s[2]*e+s[6]*n+s[10]*i+s[14])*r,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,s=t.x,r=t.y,o=t.z,a=t.w,l=2*(r*i-o*n),h=2*(o*e-s*i),u=2*(s*n-r*e);return this.x=e+a*l+r*u-o*h,this.y=n+a*h+o*l-s*u,this.z=i+a*u+s*h-r*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[4]*n+s[8]*i,this.y=s[1]*e+s[5]*n+s[9]*i,this.z=s[2]*e+s[6]*n+s[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=pt(this.x,t.x,e.x),this.y=pt(this.y,t.y,e.y),this.z=pt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=pt(this.x,t,e),this.y=pt(this.y,t,e),this.z=pt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(pt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,s=t.z,r=e.x,o=e.y,a=e.z;return this.x=i*a-s*o,this.y=s*r-n*a,this.z=n*o-i*r,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return oo.copy(this).projectOnVector(t),this.sub(oo)}reflect(t){return this.sub(oo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(pt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},oo=new I,Sl=new Bt,ft=class c{constructor(t,e,n,i,s,r,o,a,l){c.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,r,o,a,l)}set(t,e,n,i,s,r,o,a,l){let h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=s,h[5]=a,h[6]=n,h[7]=r,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,r=n[0],o=n[3],a=n[6],l=n[1],h=n[4],u=n[7],f=n[2],d=n[5],p=n[8],y=i[0],g=i[3],M=i[6],A=i[1],R=i[4],T=i[7],C=i[2],S=i[5],L=i[8];return s[0]=r*y+o*A+a*C,s[3]=r*g+o*R+a*S,s[6]=r*M+o*T+a*L,s[1]=l*y+h*A+u*C,s[4]=l*g+h*R+u*S,s[7]=l*M+h*T+u*L,s[2]=f*y+d*A+p*C,s[5]=f*g+d*R+p*S,s[8]=f*M+d*T+p*L,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],o=t[5],a=t[6],l=t[7],h=t[8];return e*r*h-e*o*l-n*s*h+n*o*a+i*s*l-i*r*a}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],o=t[5],a=t[6],l=t[7],h=t[8],u=h*r-o*l,f=o*a-h*s,d=l*s-r*a,p=e*u+n*f+i*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/p;return t[0]=u*y,t[1]=(i*l-h*n)*y,t[2]=(o*n-i*r)*y,t[3]=f*y,t[4]=(h*e-i*a)*y,t[5]=(i*s-o*e)*y,t[6]=d*y,t[7]=(n*a-l*e)*y,t[8]=(r*e-n*s)*y,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,s,r,o){let a=Math.cos(s),l=Math.sin(s);return this.set(n*a,n*l,-n*(a*r+l*o)+r+t,-i*l,i*a,-i*(-l*r+a*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(ao.makeScale(t,e)),this}rotate(t){return this.premultiply(ao.makeRotation(-t)),this}translate(t,e){return this.premultiply(ao.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},ao=new ft;function pc(c){for(let t=c.length-1;t>=0;--t)if(c[t]>=65535)return!0;return!1}function pr(c){return document.createElementNS("http://www.w3.org/1999/xhtml",c)}var wl={};function Wo(c){c in wl||(wl[c]=!0,console.warn(c))}var Tl=new ft().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Al=new ft().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function dh(){let c={enabled:!0,workingColorSpace:me,spaces:{},convert:function(i,s,r){return this.enabled===!1||s===r||!s||!r||(this.spaces[s].transfer===ur&&(i.r=ln(i.r),i.g=ln(i.g),i.b=ln(i.b)),this.spaces[s].primaries!==this.spaces[r].primaries&&(i.applyMatrix3(this.spaces[s].toXYZ),i.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===ur&&(i.r=Mi(i.r),i.g=Mi(i.g),i.b=Mi(i.b))),i},workingToColorSpace:function(i,s){return this.convert(i,this.workingColorSpace,s)},colorSpaceToWorking:function(i,s){return this.convert(i,s,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===ga?Ho:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,s=this.workingColorSpace){return i.fromArray(this.spaces[s].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,s,r){return i.copy(this.spaces[s].toXYZ).multiply(this.spaces[r].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(i,s){return Wo("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),c.workingToColorSpace(i,s)},toWorkingColorSpace:function(i,s){return Wo("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),c.colorSpaceToWorking(i,s)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return c.define({[me]:{primaries:t,whitePoint:n,transfer:Ho,toXYZ:Tl,fromXYZ:Al,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Nt},outputColorSpaceConfig:{drawingBufferColorSpace:Nt}},[Nt]:{primaries:t,whitePoint:n,transfer:ur,toXYZ:Tl,fromXYZ:Al,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Nt}}}),c}var ne=dh();function ln(c){return c<.04045?c*.0773993808:Math.pow(c*.9478672986+.0521327014,2.4)}function Mi(c){return c<.0031308?c*12.92:1.055*Math.pow(c,.41666)-.055}var ci,mr=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{ci===void 0&&(ci=pr("canvas")),ci.width=t.width,ci.height=t.height;let i=ci.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=ci}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=pr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),s=i.data;for(let r=0;r<s.length;r++)s[r]=ln(s[r]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(ln(e[n]/255)*255):e[n]=ln(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},ph=1e6,gr=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ph++}),this.uuid=Se(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let r=0,o=i.length;r<o;r++)i[r].isDataTexture?s.push(lo(i[r].image)):s.push(lo(i[r]))}else s=lo(i);n.url=s}return e||(t.images[this.uuid]=n),n}};function lo(c){return typeof HTMLImageElement<"u"&&c instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&c instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&c instanceof ImageBitmap?mr.getDataURL(c):c.data?{data:Array.from(c.data),width:c.width,height:c.height,type:c.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var mh=1e6,co=new I,we=class c extends En{constructor(t=c.DEFAULT_IMAGE,e=c.DEFAULT_MAPPING,n=Wn,i=Wn,s=Oi,r=Ls,o=da,a=fa,l=c.DEFAULT_ANISOTROPY,h=ga){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:mh++}),this.uuid=Se(),this.name="",this.source=new gr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=r,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=a,this.offset=new st(0,0),this.repeat=new st(1,1),this.center=new st(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ft,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(co).x}get height(){return this.source.getSize(co).y}get depth(){return this.source.getSize(co).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==la)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case cn:t.x=t.x-Math.floor(t.x);break;case Wn:t.x=t.x<0?0:1;break;case os:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case cn:t.y=t.y-Math.floor(t.y);break;case Wn:t.y=t.y<0?0:1;break;case os:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};we.DEFAULT_IMAGE=null;we.DEFAULT_MAPPING=la;we.DEFAULT_ANISOTROPY=1;var te=class c{constructor(t=0,e=0,n=0,i=1){c.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,s=this.w,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i+r[12]*s,this.y=r[1]*e+r[5]*n+r[9]*i+r[13]*s,this.z=r[2]*e+r[6]*n+r[10]*i+r[14]*s,this.w=r[3]*e+r[7]*n+r[11]*i+r[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,s,a=t.elements,l=a[0],h=a[4],u=a[8],f=a[1],d=a[5],p=a[9],y=a[2],g=a[6],M=a[10];if(Math.abs(h-f)<.01&&Math.abs(u-y)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+y)<.1&&Math.abs(p+g)<.1&&Math.abs(l+d+M-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let R=(l+1)/2,T=(d+1)/2,C=(M+1)/2,S=(h+f)/4,L=(u+y)/4,D=(p+g)/4;return R>T&&R>C?R<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(R),i=S/n,s=L/n):T>C?T<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(T),n=S/i,s=D/i):C<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(C),n=L/s,i=D/s),this.set(n,i,s,e),this}let A=Math.sqrt((g-p)*(g-p)+(u-y)*(u-y)+(f-h)*(f-h));return Math.abs(A)<.001&&(A=1),this.x=(g-p)/A,this.y=(u-y)/A,this.z=(f-h)/A,this.w=Math.acos((l+d+M-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=pt(this.x,t.x,e.x),this.y=pt(this.y,t.y,e.y),this.z=pt(this.z,t.z,e.z),this.w=pt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=pt(this.x,t,e),this.y=pt(this.y,t,e),this.z=pt(this.z,t,e),this.w=pt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(pt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var ie=class{constructor(t=new I(1/0,1/0,1/0),e=new I(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(De.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(De.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=De.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let s=n.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0)for(let r=0,o=s.count;r<o;r++)t.isMesh===!0?t.getVertexPosition(r,De):De.fromBufferAttribute(s,r),De.applyMatrix4(t.matrixWorld),this.expandByPoint(De);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Os.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Os.copy(n.boundingBox)),Os.applyMatrix4(t.matrixWorld),this.union(Os)}let i=t.children;for(let s=0,r=i.length;s<r;s++)this.expandByObject(i[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,De),De.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(qi),zs.subVectors(this.max,qi),hi.subVectors(t.a,qi),ui.subVectors(t.b,qi),fi.subVectors(t.c,qi),yn.subVectors(ui,hi),vn.subVectors(fi,ui),Bn.subVectors(hi,fi);let e=[0,-yn.z,yn.y,0,-vn.z,vn.y,0,-Bn.z,Bn.y,yn.z,0,-yn.x,vn.z,0,-vn.x,Bn.z,0,-Bn.x,-yn.y,yn.x,0,-vn.y,vn.x,0,-Bn.y,Bn.x,0];return!ho(e,hi,ui,fi,zs)||(e=[1,0,0,0,1,0,0,0,1],!ho(e,hi,ui,fi,zs))?!1:(Bs.crossVectors(yn,vn),e=[Bs.x,Bs.y,Bs.z],ho(e,hi,ui,fi,zs))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,De).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(De).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(tn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),tn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),tn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),tn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),tn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),tn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),tn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),tn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(tn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},tn=[new I,new I,new I,new I,new I,new I,new I,new I],De=new I,Os=new ie,hi=new I,ui=new I,fi=new I,yn=new I,vn=new I,Bn=new I,qi=new I,zs=new I,Bs=new I,kn=new I;function ho(c,t,e,n,i){for(let s=0,r=c.length-3;s<=r;s+=3){kn.fromArray(c,s);let o=i.x*Math.abs(kn.x)+i.y*Math.abs(kn.y)+i.z*Math.abs(kn.z),a=t.dot(kn),l=e.dot(kn),h=n.dot(kn);if(Math.max(-Math.max(a,l,h),Math.min(a,l,h))>o)return!1}return!0}var gh=new ie,Yi=new I,uo=new I,le=class{constructor(t=new I,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):gh.setFromPoints(t).getCenter(n);let i=0;for(let s=0,r=t.length;s<r;s++)i=Math.max(i,n.distanceToSquared(t[s]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Yi.subVectors(t,this.center);let e=Yi.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(Yi,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(uo.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Yi.copy(t.center).add(uo)),this.expandByPoint(Yi.copy(t.center).sub(uo))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},en=new I,fo=new I,ks=new I,Mn=new I,po=new I,Vs=new I,mo=new I,Kn=class{constructor(t=new I,e=new I(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,en)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=en.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(en.copy(this.origin).addScaledVector(this.direction,e),en.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){fo.copy(t).add(e).multiplyScalar(.5),ks.copy(e).sub(t).normalize(),Mn.copy(this.origin).sub(fo);let s=t.distanceTo(e)*.5,r=-this.direction.dot(ks),o=Mn.dot(this.direction),a=-Mn.dot(ks),l=Mn.lengthSq(),h=Math.abs(1-r*r),u,f,d,p;if(h>0)if(u=r*a-o,f=r*o-a,p=s*h,u>=0)if(f>=-p)if(f<=p){let y=1/h;u*=y,f*=y,d=u*(u+r*f+2*o)+f*(r*u+f+2*a)+l}else f=s,u=Math.max(0,-(r*f+o)),d=-u*u+f*(f+2*a)+l;else f=-s,u=Math.max(0,-(r*f+o)),d=-u*u+f*(f+2*a)+l;else f<=-p?(u=Math.max(0,-(-r*s+o)),f=u>0?-s:Math.min(Math.max(-s,-a),s),d=-u*u+f*(f+2*a)+l):f<=p?(u=0,f=Math.min(Math.max(-s,-a),s),d=f*(f+2*a)+l):(u=Math.max(0,-(r*s+o)),f=u>0?s:Math.min(Math.max(-s,-a),s),d=-u*u+f*(f+2*a)+l);else f=r>0?-s:s,u=Math.max(0,-(r*f+o)),d=-u*u+f*(f+2*a)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(fo).addScaledVector(ks,f),d}intersectSphere(t,e){en.subVectors(t.center,this.origin);let n=en.dot(this.direction),i=en.dot(en)-n*n,s=t.radius*t.radius;if(i>s)return null;let r=Math.sqrt(s-i),o=n-r,a=n+r;return a<0?null:o<0?this.at(a,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,s,r,o,a,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return l>=0?(n=(t.min.x-f.x)*l,i=(t.max.x-f.x)*l):(n=(t.max.x-f.x)*l,i=(t.min.x-f.x)*l),h>=0?(s=(t.min.y-f.y)*h,r=(t.max.y-f.y)*h):(s=(t.max.y-f.y)*h,r=(t.min.y-f.y)*h),n>r||s>i||((s>n||isNaN(n))&&(n=s),(r<i||isNaN(i))&&(i=r),u>=0?(o=(t.min.z-f.z)*u,a=(t.max.z-f.z)*u):(o=(t.max.z-f.z)*u,a=(t.min.z-f.z)*u),n>a||o>i)||((o>n||n!==n)&&(n=o),(a<i||i!==i)&&(i=a),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,en)!==null}intersectTriangle(t,e,n,i,s){po.subVectors(e,t),Vs.subVectors(n,t),mo.crossVectors(po,Vs);let r=this.direction.dot(mo),o;if(r>0){if(i)return null;o=1}else if(r<0)o=-1,r=-r;else return null;Mn.subVectors(this.origin,t);let a=o*this.direction.dot(Vs.crossVectors(Mn,Vs));if(a<0)return null;let l=o*this.direction.dot(po.cross(Mn));if(l<0||a+l>r)return null;let h=-o*Mn.dot(mo);return h<0?null:this.at(h/r,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},at=class c{constructor(t,e,n,i,s,r,o,a,l,h,u,f,d,p,y,g){c.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,r,o,a,l,h,u,f,d,p,y,g)}set(t,e,n,i,s,r,o,a,l,h,u,f,d,p,y,g){let M=this.elements;return M[0]=t,M[4]=e,M[8]=n,M[12]=i,M[1]=s,M[5]=r,M[9]=o,M[13]=a,M[2]=l,M[6]=h,M[10]=u,M[14]=f,M[3]=d,M[7]=p,M[11]=y,M[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new c().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,i=1/di.setFromMatrixColumn(t,0).length(),s=1/di.setFromMatrixColumn(t,1).length(),r=1/di.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*s,e[5]=n[5]*s,e[6]=n[6]*s,e[7]=0,e[8]=n[8]*r,e[9]=n[9]*r,e[10]=n[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,s=t.z,r=Math.cos(n),o=Math.sin(n),a=Math.cos(i),l=Math.sin(i),h=Math.cos(s),u=Math.sin(s);if(t.order==="XYZ"){let f=r*h,d=r*u,p=o*h,y=o*u;e[0]=a*h,e[4]=-a*u,e[8]=l,e[1]=d+p*l,e[5]=f-y*l,e[9]=-o*a,e[2]=y-f*l,e[6]=p+d*l,e[10]=r*a}else if(t.order==="YXZ"){let f=a*h,d=a*u,p=l*h,y=l*u;e[0]=f+y*o,e[4]=p*o-d,e[8]=r*l,e[1]=r*u,e[5]=r*h,e[9]=-o,e[2]=d*o-p,e[6]=y+f*o,e[10]=r*a}else if(t.order==="ZXY"){let f=a*h,d=a*u,p=l*h,y=l*u;e[0]=f-y*o,e[4]=-r*u,e[8]=p+d*o,e[1]=d+p*o,e[5]=r*h,e[9]=y-f*o,e[2]=-r*l,e[6]=o,e[10]=r*a}else if(t.order==="ZYX"){let f=r*h,d=r*u,p=o*h,y=o*u;e[0]=a*h,e[4]=p*l-d,e[8]=f*l+y,e[1]=a*u,e[5]=y*l+f,e[9]=d*l-p,e[2]=-l,e[6]=o*a,e[10]=r*a}else if(t.order==="YZX"){let f=r*a,d=r*l,p=o*a,y=o*l;e[0]=a*h,e[4]=y-f*u,e[8]=p*u+d,e[1]=u,e[5]=r*h,e[9]=-o*h,e[2]=-l*h,e[6]=d*u+p,e[10]=f-y*u}else if(t.order==="XZY"){let f=r*a,d=r*l,p=o*a,y=o*l;e[0]=a*h,e[4]=-u,e[8]=l*h,e[1]=f*u+y,e[5]=r*h,e[9]=d*u-p,e[2]=p*u-d,e[6]=o*h,e[10]=y*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(xh,t,_h)}lookAt(t,e,n){let i=this.elements;return de.subVectors(t,e),de.lengthSq()===0&&(de.z=1),de.normalize(),bn.crossVectors(n,de),bn.lengthSq()===0&&(Math.abs(n.z)===1?de.x+=1e-4:de.z+=1e-4,de.normalize(),bn.crossVectors(n,de)),bn.normalize(),Hs.crossVectors(de,bn),i[0]=bn.x,i[4]=Hs.x,i[8]=de.x,i[1]=bn.y,i[5]=Hs.y,i[9]=de.y,i[2]=bn.z,i[6]=Hs.z,i[10]=de.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,r=n[0],o=n[4],a=n[8],l=n[12],h=n[1],u=n[5],f=n[9],d=n[13],p=n[2],y=n[6],g=n[10],M=n[14],A=n[3],R=n[7],T=n[11],C=n[15],S=i[0],L=i[4],D=i[8],z=i[12],W=i[1],q=i[5],Z=i[9],j=i[13],O=i[2],V=i[6],et=i[10],Y=i[14],J=i[3],dt=i[7],rt=i[11],ut=i[15];return s[0]=r*S+o*W+a*O+l*J,s[4]=r*L+o*q+a*V+l*dt,s[8]=r*D+o*Z+a*et+l*rt,s[12]=r*z+o*j+a*Y+l*ut,s[1]=h*S+u*W+f*O+d*J,s[5]=h*L+u*q+f*V+d*dt,s[9]=h*D+u*Z+f*et+d*rt,s[13]=h*z+u*j+f*Y+d*ut,s[2]=p*S+y*W+g*O+M*J,s[6]=p*L+y*q+g*V+M*dt,s[10]=p*D+y*Z+g*et+M*rt,s[14]=p*z+y*j+g*Y+M*ut,s[3]=A*S+R*W+T*O+C*J,s[7]=A*L+R*q+T*V+C*dt,s[11]=A*D+R*Z+T*et+C*rt,s[15]=A*z+R*j+T*Y+C*ut,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],s=t[12],r=t[1],o=t[5],a=t[9],l=t[13],h=t[2],u=t[6],f=t[10],d=t[14],p=t[3],y=t[7],g=t[11],M=t[15];return p*(+s*a*u-i*l*u-s*o*f+n*l*f+i*o*d-n*a*d)+y*(+e*a*d-e*l*f+s*r*f-i*r*d+i*l*h-s*a*h)+g*(+e*l*u-e*o*d-s*r*u+n*r*d+s*o*h-n*l*h)+M*(-i*o*h-e*a*u+e*o*f+i*r*u-n*r*f+n*a*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],o=t[5],a=t[6],l=t[7],h=t[8],u=t[9],f=t[10],d=t[11],p=t[12],y=t[13],g=t[14],M=t[15],A=u*g*l-y*f*l+y*a*d-o*g*d-u*a*M+o*f*M,R=p*f*l-h*g*l-p*a*d+r*g*d+h*a*M-r*f*M,T=h*y*l-p*u*l+p*o*d-r*y*d-h*o*M+r*u*M,C=p*u*a-h*y*a-p*o*f+r*y*f+h*o*g-r*u*g,S=e*A+n*R+i*T+s*C;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let L=1/S;return t[0]=A*L,t[1]=(y*f*s-u*g*s-y*i*d+n*g*d+u*i*M-n*f*M)*L,t[2]=(o*g*s-y*a*s+y*i*l-n*g*l-o*i*M+n*a*M)*L,t[3]=(u*a*s-o*f*s-u*i*l+n*f*l+o*i*d-n*a*d)*L,t[4]=R*L,t[5]=(h*g*s-p*f*s+p*i*d-e*g*d-h*i*M+e*f*M)*L,t[6]=(p*a*s-r*g*s-p*i*l+e*g*l+r*i*M-e*a*M)*L,t[7]=(r*f*s-h*a*s+h*i*l-e*f*l-r*i*d+e*a*d)*L,t[8]=T*L,t[9]=(p*u*s-h*y*s-p*n*d+e*y*d+h*n*M-e*u*M)*L,t[10]=(r*y*s-p*o*s+p*n*l-e*y*l-r*n*M+e*o*M)*L,t[11]=(h*o*s-r*u*s-h*n*l+e*u*l+r*n*d-e*o*d)*L,t[12]=C*L,t[13]=(h*y*i-p*u*i+p*n*f-e*y*f-h*n*g+e*u*g)*L,t[14]=(p*o*i-r*y*i-p*n*a+e*y*a+r*n*g-e*o*g)*L,t[15]=(r*u*i-h*o*i+h*n*a-e*u*a-r*n*f+e*o*f)*L,this}scale(t){let e=this.elements,n=t.x,i=t.y,s=t.z;return e[0]*=n,e[4]*=i,e[8]*=s,e[1]*=n,e[5]*=i,e[9]*=s,e[2]*=n,e[6]*=i,e[10]*=s,e[3]*=n,e[7]*=i,e[11]*=s,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),s=1-n,r=t.x,o=t.y,a=t.z,l=s*r,h=s*o;return this.set(l*r+n,l*o-i*a,l*a+i*o,0,l*o+i*a,h*o+n,h*a-i*r,0,l*a-i*o,h*a+i*r,s*a*a+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,s,r){return this.set(1,n,s,0,t,1,r,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,s=e._x,r=e._y,o=e._z,a=e._w,l=s+s,h=r+r,u=o+o,f=s*l,d=s*h,p=s*u,y=r*h,g=r*u,M=o*u,A=a*l,R=a*h,T=a*u,C=n.x,S=n.y,L=n.z;return i[0]=(1-(y+M))*C,i[1]=(d+T)*C,i[2]=(p-R)*C,i[3]=0,i[4]=(d-T)*S,i[5]=(1-(f+M))*S,i[6]=(g+A)*S,i[7]=0,i[8]=(p+R)*L,i[9]=(g-A)*L,i[10]=(1-(f+y))*L,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements,s=di.set(i[0],i[1],i[2]).length(),r=di.set(i[4],i[5],i[6]).length(),o=di.set(i[8],i[9],i[10]).length();this.determinant()<0&&(s=-s),t.x=i[12],t.y=i[13],t.z=i[14],Ne.copy(this);let l=1/s,h=1/r,u=1/o;return Ne.elements[0]*=l,Ne.elements[1]*=l,Ne.elements[2]*=l,Ne.elements[4]*=h,Ne.elements[5]*=h,Ne.elements[6]*=h,Ne.elements[8]*=u,Ne.elements[9]*=u,Ne.elements[10]*=u,e.setFromRotationMatrix(Ne),n.x=s,n.y=r,n.z=o,this}makePerspective(t,e,n,i,s,r,o=An,a=!1){let l=this.elements,h=2*s/(e-t),u=2*s/(n-i),f=(e+t)/(e-t),d=(n+i)/(n-i),p,y;if(a)p=s/(r-s),y=r*s/(r-s);else if(o===An)p=-(r+s)/(r-s),y=-2*r*s/(r-s);else if(o===dr)p=-r/(r-s),y=-r*s/(r-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=u,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=y,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,s,r,o=An,a=!1){let l=this.elements,h=2/(e-t),u=2/(n-i),f=-(e+t)/(e-t),d=-(n+i)/(n-i),p,y;if(a)p=1/(r-s),y=r/(r-s);else if(o===An)p=-2/(r-s),y=-(r+s)/(r-s);else if(o===dr)p=-1/(r-s),y=-s/(r-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=0,l[12]=f,l[1]=0,l[5]=u,l[9]=0,l[13]=d,l[2]=0,l[6]=0,l[10]=p,l[14]=y,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},di=new I,Ne=new at,xh=new I(0,0,0),_h=new I(1,1,1),bn=new I,Hs=new I,de=new I,El=new at,Rl=new Bt,Oe=class c{constructor(t=0,e=0,n=0,i=c.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,s=i[0],r=i[4],o=i[8],a=i[1],l=i[5],h=i[9],u=i[2],f=i[6],d=i[10];switch(e){case"XYZ":this._y=Math.asin(pt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-r,s)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-pt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(a,l)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(pt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-r,l)):(this._y=0,this._z=Math.atan2(a,s));break;case"ZYX":this._y=Math.asin(-pt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(a,s)):(this._x=0,this._z=Math.atan2(-r,l));break;case"YZX":this._z=Math.asin(pt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-pt(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return El.makeRotationFromQuaternion(t),this.setFromRotationMatrix(El,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Rl.setFromEuler(this),this.setFromQuaternion(Rl,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Oe.DEFAULT_ORDER="XYZ";var xr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},yh=1e6,Cl=new I,pi=new Bt,nn=new at,Gs=new I,Zi=new I,vh=new I,Mh=new Bt,Il=new I(1,0,0),Pl=new I(0,1,0),Ll=new I(0,0,1),Dl={type:"added"},bh={type:"removed"},mi={type:"childadded",child:null},go={type:"childremoved",child:null},It=class c extends En{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:yh++}),this.uuid=Se(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=c.DEFAULT_UP.clone();let t=new I,e=new Oe,n=new Bt,i=new I(1,1,1);function s(){n.setFromEuler(e,!1)}function r(){e.setFromQuaternion(n,void 0,!1)}e._onChange(s),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new at},normalMatrix:{value:new ft}}),this.matrix=new at,this.matrixWorld=new at,this.matrixAutoUpdate=c.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=c.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new xr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return pi.setFromAxisAngle(t,e),this.quaternion.multiply(pi),this}rotateOnWorldAxis(t,e){return pi.setFromAxisAngle(t,e),this.quaternion.premultiply(pi),this}rotateX(t){return this.rotateOnAxis(Il,t)}rotateY(t){return this.rotateOnAxis(Pl,t)}rotateZ(t){return this.rotateOnAxis(Ll,t)}translateOnAxis(t,e){return Cl.copy(t).applyQuaternion(this.quaternion),this.position.add(Cl.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Il,t)}translateY(t){return this.translateOnAxis(Pl,t)}translateZ(t){return this.translateOnAxis(Ll,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(nn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Gs.copy(t):Gs.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),Zi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?nn.lookAt(Zi,Gs,this.up):nn.lookAt(Gs,Zi,this.up),this.quaternion.setFromRotationMatrix(nn),i&&(nn.extractRotation(i.matrixWorld),pi.setFromRotationMatrix(nn),this.quaternion.premultiply(pi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Dl),mi.child=t,this.dispatchEvent(mi),mi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(bh),go.child=t,this.dispatchEvent(go),go.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),nn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),nn.multiply(t.parent.matrixWorld)),t.applyMatrix4(nn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Dl),mi.child=t,this.dispatchEvent(mi),mi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let r=this.children[n].getObjectByProperty(t,e);if(r!==void 0)return r}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Zi,t,vh),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Zi,Mh,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function s(o,a){return o[a.uuid]===void 0&&(o[a.uuid]=a.toJSON(t)),a.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let a=o.shapes;if(Array.isArray(a))for(let l=0,h=a.length;l<h;l++){let u=a[l];s(t.shapes,u)}else s(t.shapes,a)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let a=0,l=this.material.length;a<l;a++)o.push(s(t.materials,this.material[a]));i.material=o}else i.material=s(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let a=this.animations[o];i.animations.push(s(t.animations,a))}}if(e){let o=r(t.geometries),a=r(t.materials),l=r(t.textures),h=r(t.images),u=r(t.shapes),f=r(t.skeletons),d=r(t.animations),p=r(t.nodes);o.length>0&&(n.geometries=o),a.length>0&&(n.materials=a),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=i,n;function r(o){let a=[];for(let l in o){let h=o[l];delete h.metadata,a.push(h)}return a}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}};It.DEFAULT_UP=new I(0,1,0);It.DEFAULT_MATRIX_AUTO_UPDATE=!0;It.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ue=new I,sn=new I,xo=new I,rn=new I,gi=new I,xi=new I,Nl=new I,_o=new I,yo=new I,vo=new I,Mo=new te,bo=new te,So=new te,Tn=class c{constructor(t=new I,e=new I,n=new I){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),Ue.subVectors(t,e),i.cross(Ue);let s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(t,e,n,i,s){Ue.subVectors(i,e),sn.subVectors(n,e),xo.subVectors(t,e);let r=Ue.dot(Ue),o=Ue.dot(sn),a=Ue.dot(xo),l=sn.dot(sn),h=sn.dot(xo),u=r*l-o*o;if(u===0)return s.set(0,0,0),null;let f=1/u,d=(l*a-o*h)*f,p=(r*h-o*a)*f;return s.set(1-d-p,p,d)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,rn)===null?!1:rn.x>=0&&rn.y>=0&&rn.x+rn.y<=1}static getInterpolation(t,e,n,i,s,r,o,a){return this.getBarycoord(t,e,n,i,rn)===null?(a.x=0,a.y=0,"z"in a&&(a.z=0),"w"in a&&(a.w=0),null):(a.setScalar(0),a.addScaledVector(s,rn.x),a.addScaledVector(r,rn.y),a.addScaledVector(o,rn.z),a)}static getInterpolatedAttribute(t,e,n,i,s,r){return Mo.setScalar(0),bo.setScalar(0),So.setScalar(0),Mo.fromBufferAttribute(t,e),bo.fromBufferAttribute(t,n),So.fromBufferAttribute(t,i),r.setScalar(0),r.addScaledVector(Mo,s.x),r.addScaledVector(bo,s.y),r.addScaledVector(So,s.z),r}static isFrontFacing(t,e,n,i){return Ue.subVectors(n,e),sn.subVectors(t,e),Ue.cross(sn).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Ue.subVectors(this.c,this.b),sn.subVectors(this.a,this.b),Ue.cross(sn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return c.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return c.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,s){return c.getInterpolation(t,this.a,this.b,this.c,e,n,i,s)}containsPoint(t){return c.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return c.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,s=this.c,r,o;gi.subVectors(i,n),xi.subVectors(s,n),_o.subVectors(t,n);let a=gi.dot(_o),l=xi.dot(_o);if(a<=0&&l<=0)return e.copy(n);yo.subVectors(t,i);let h=gi.dot(yo),u=xi.dot(yo);if(h>=0&&u<=h)return e.copy(i);let f=a*u-h*l;if(f<=0&&a>=0&&h<=0)return r=a/(a-h),e.copy(n).addScaledVector(gi,r);vo.subVectors(t,s);let d=gi.dot(vo),p=xi.dot(vo);if(p>=0&&d<=p)return e.copy(s);let y=d*l-a*p;if(y<=0&&l>=0&&p<=0)return o=l/(l-p),e.copy(n).addScaledVector(xi,o);let g=h*p-d*u;if(g<=0&&u-h>=0&&d-p>=0)return Nl.subVectors(s,i),o=(u-h)/(u-h+(d-p)),e.copy(i).addScaledVector(Nl,o);let M=1/(g+y+f);return r=y*M,o=f*M,e.copy(n).addScaledVector(gi,r).addScaledVector(xi,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},mc={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Sn={h:0,s:0,l:0},Ws={h:0,s:0,l:0};function wo(c,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?c+(t-c)*6*e:e<1/2?t:e<2/3?c+(t-c)*6*(2/3-e):c}var lt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Nt){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ne.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=ne.workingColorSpace){return this.r=t,this.g=e,this.b=n,ne.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=ne.workingColorSpace){if(t=xa(t,1),e=pt(e,0,1),n=pt(n,0,1),e===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+e):n+e-n*e,r=2*n-s;this.r=wo(r,s,t+1/3),this.g=wo(r,s,t),this.b=wo(r,s,t-1/3)}return ne.colorSpaceToWorking(this,i),this}setStyle(t,e=Nt){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let s,r=i[1],o=i[2];switch(r){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let s=i[1],r=s.length;if(r===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(s,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Nt){let n=mc[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ln(t.r),this.g=ln(t.g),this.b=ln(t.b),this}copyLinearToSRGB(t){return this.r=Mi(t.r),this.g=Mi(t.g),this.b=Mi(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Nt){return ne.workingToColorSpace(Qt.copy(this),t),Math.round(pt(Qt.r*255,0,255))*65536+Math.round(pt(Qt.g*255,0,255))*256+Math.round(pt(Qt.b*255,0,255))}getHexString(t=Nt){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ne.workingColorSpace){ne.workingToColorSpace(Qt.copy(this),e);let n=Qt.r,i=Qt.g,s=Qt.b,r=Math.max(n,i,s),o=Math.min(n,i,s),a,l,h=(o+r)/2;if(o===r)a=0,l=0;else{let u=r-o;switch(l=h<=.5?u/(r+o):u/(2-r-o),r){case n:a=(i-s)/u+(i<s?6:0);break;case i:a=(s-n)/u+2;break;case s:a=(n-i)/u+4;break}a/=6}return t.h=a,t.s=l,t.l=h,t}getRGB(t,e=ne.workingColorSpace){return ne.workingToColorSpace(Qt.copy(this),e),t.r=Qt.r,t.g=Qt.g,t.b=Qt.b,t}getStyle(t=Nt){ne.workingToColorSpace(Qt.copy(this),t);let e=Qt.r,n=Qt.g,i=Qt.b;return t!==Nt?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(Sn),this.setHSL(Sn.h+t,Sn.s+e,Sn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Sn),t.getHSL(Ws);let n=ns(Sn.h,Ws.h,e),i=ns(Sn.s,Ws.s,e),s=ns(Sn.l,Ws.l,e);return this.setHSL(n,i,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,s=t.elements;return this.r=s[0]*e+s[3]*n+s[6]*i,this.g=s[1]*e+s[4]*n+s[7]*i,this.b=s[2]*e+s[5]*n+s[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Qt=new lt;lt.NAMES=mc;var Sh=1e6,Te=class extends En{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Sh++}),this.uuid=Se(),this.name="",this.type="Material",this.blending=Oo,this.side=Si,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Bo,this.blendDst=ko,this.blendEquation=zo,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new lt(0,0,0),this.blendAlpha=0,this.depthFunc=rs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Go,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Gn,this.stencilZFail=Gn,this.stencilZPass=Gn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Oo&&(n.blending=this.blending),this.side!==Si&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Bo&&(n.blendSrc=this.blendSrc),this.blendDst!==ko&&(n.blendDst=this.blendDst),this.blendEquation!==zo&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==rs&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Go&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Gn&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Gn&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Gn&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(s){let r=[];for(let o in s){let a=s[o];delete a.metadata,r.push(a)}return r}if(e){let s=i(t.textures),r=i(t.images);s.length>0&&(n.textures=s),r.length>0&&(n.images=r)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=e[s].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},At=class extends Te{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new lt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Oe,this.combine=aa,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var zt=new I,Xs=new st,wh=1e6,kt=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:wh++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=fr,this.updateRanges=[],this.gpuType=Or,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Xs.fromBufferAttribute(this,e),Xs.applyMatrix3(t),this.setXY(e,Xs.x,Xs.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)zt.fromBufferAttribute(this,e),zt.applyMatrix3(t),this.setXYZ(e,zt.x,zt.y,zt.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)zt.fromBufferAttribute(this,e),zt.applyMatrix4(t),this.setXYZ(e,zt.x,zt.y,zt.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)zt.fromBufferAttribute(this,e),zt.applyNormalMatrix(t),this.setXYZ(e,zt.x,zt.y,zt.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)zt.fromBufferAttribute(this,e),zt.transformDirection(t),this.setXYZ(e,zt.x,zt.y,zt.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Fe(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=bt(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Fe(e,this.array)),e}setX(t,e){return this.normalized&&(e=bt(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Fe(e,this.array)),e}setY(t,e){return this.normalized&&(e=bt(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Fe(e,this.array)),e}setZ(t,e){return this.normalized&&(e=bt(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Fe(e,this.array)),e}setW(t,e){return this.normalized&&(e=bt(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=bt(e,this.array),n=bt(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=bt(e,this.array),n=bt(n,this.array),i=bt(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,s){return t*=this.itemSize,this.normalized&&(e=bt(e,this.array),n=bt(n,this.array),i=bt(i,this.array),s=bt(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==fr&&(t.usage=this.usage),t}};var _r=class extends kt{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var yr=class extends kt{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Tt=class extends kt{constructor(t,e,n){super(new Float32Array(t),e,n)}},Th=1e6,be=new at,To=new It,_i=new I,pe=new ie,Ki=new ie,qt=new I,Vt=class c extends En{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Th++}),this.uuid=Se(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(pc(t)?yr:_r)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new ft().getNormalMatrix(t);n.applyNormalMatrix(s),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return be.makeRotationFromQuaternion(t),this.applyMatrix4(be),this}rotateX(t){return be.makeRotationX(t),this.applyMatrix4(be),this}rotateY(t){return be.makeRotationY(t),this.applyMatrix4(be),this}rotateZ(t){return be.makeRotationZ(t),this.applyMatrix4(be),this}translate(t,e,n){return be.makeTranslation(t,e,n),this.applyMatrix4(be),this}scale(t,e,n){return be.makeScale(t,e,n),this.applyMatrix4(be),this}lookAt(t){return To.lookAt(t),To.updateMatrix(),this.applyMatrix4(To.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(_i).negate(),this.translate(_i.x,_i.y,_i.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,s=t.length;i<s;i++){let r=t[i];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new Tt(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let s=t[i];e.setXYZ(i,s.x,s.y,s.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ie);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new I(-1/0,-1/0,-1/0),new I(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let s=e[n];pe.setFromBufferAttribute(s),this.morphTargetsRelative?(qt.addVectors(this.boundingBox.min,pe.min),this.boundingBox.expandByPoint(qt),qt.addVectors(this.boundingBox.max,pe.max),this.boundingBox.expandByPoint(qt)):(this.boundingBox.expandByPoint(pe.min),this.boundingBox.expandByPoint(pe.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new le);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new I,1/0);return}if(t){let n=this.boundingSphere.center;if(pe.setFromBufferAttribute(t),e)for(let s=0,r=e.length;s<r;s++){let o=e[s];Ki.setFromBufferAttribute(o),this.morphTargetsRelative?(qt.addVectors(pe.min,Ki.min),pe.expandByPoint(qt),qt.addVectors(pe.max,Ki.max),pe.expandByPoint(qt)):(pe.expandByPoint(Ki.min),pe.expandByPoint(Ki.max))}pe.getCenter(n);let i=0;for(let s=0,r=t.count;s<r;s++)qt.fromBufferAttribute(t,s),i=Math.max(i,n.distanceToSquared(qt));if(e)for(let s=0,r=e.length;s<r;s++){let o=e[s],a=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)qt.fromBufferAttribute(o,l),a&&(_i.fromBufferAttribute(t,l),qt.add(_i)),i=Math.max(i,n.distanceToSquared(qt))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,s=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new kt(new Float32Array(4*n.count),4));let r=this.getAttribute("tangent"),o=[],a=[];for(let D=0;D<n.count;D++)o[D]=new I,a[D]=new I;let l=new I,h=new I,u=new I,f=new st,d=new st,p=new st,y=new I,g=new I;function M(D,z,W){l.fromBufferAttribute(n,D),h.fromBufferAttribute(n,z),u.fromBufferAttribute(n,W),f.fromBufferAttribute(s,D),d.fromBufferAttribute(s,z),p.fromBufferAttribute(s,W),h.sub(l),u.sub(l),d.sub(f),p.sub(f);let q=1/(d.x*p.y-p.x*d.y);isFinite(q)&&(y.copy(h).multiplyScalar(p.y).addScaledVector(u,-d.y).multiplyScalar(q),g.copy(u).multiplyScalar(d.x).addScaledVector(h,-p.x).multiplyScalar(q),o[D].add(y),o[z].add(y),o[W].add(y),a[D].add(g),a[z].add(g),a[W].add(g))}let A=this.groups;A.length===0&&(A=[{start:0,count:t.count}]);for(let D=0,z=A.length;D<z;++D){let W=A[D],q=W.start,Z=W.count;for(let j=q,O=q+Z;j<O;j+=3)M(t.getX(j+0),t.getX(j+1),t.getX(j+2))}let R=new I,T=new I,C=new I,S=new I;function L(D){C.fromBufferAttribute(i,D),S.copy(C);let z=o[D];R.copy(z),R.sub(C.multiplyScalar(C.dot(z))).normalize(),T.crossVectors(S,z);let q=T.dot(a[D])<0?-1:1;r.setXYZW(D,R.x,R.y,R.z,q)}for(let D=0,z=A.length;D<z;++D){let W=A[D],q=W.start,Z=W.count;for(let j=q,O=q+Z;j<O;j+=3)L(t.getX(j+0)),L(t.getX(j+1)),L(t.getX(j+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new kt(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let i=new I,s=new I,r=new I,o=new I,a=new I,l=new I,h=new I,u=new I;if(t)for(let f=0,d=t.count;f<d;f+=3){let p=t.getX(f+0),y=t.getX(f+1),g=t.getX(f+2);i.fromBufferAttribute(e,p),s.fromBufferAttribute(e,y),r.fromBufferAttribute(e,g),h.subVectors(r,s),u.subVectors(i,s),h.cross(u),o.fromBufferAttribute(n,p),a.fromBufferAttribute(n,y),l.fromBufferAttribute(n,g),o.add(h),a.add(h),l.add(h),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(y,a.x,a.y,a.z),n.setXYZ(g,l.x,l.y,l.z)}else for(let f=0,d=e.count;f<d;f+=3)i.fromBufferAttribute(e,f+0),s.fromBufferAttribute(e,f+1),r.fromBufferAttribute(e,f+2),h.subVectors(r,s),u.subVectors(i,s),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)qt.fromBufferAttribute(t,e),qt.normalize(),t.setXYZ(e,qt.x,qt.y,qt.z)}toNonIndexed(){function t(o,a){let l=o.array,h=o.itemSize,u=o.normalized,f=new l.constructor(a.length*h),d=0,p=0;for(let y=0,g=a.length;y<g;y++){o.isInterleavedBufferAttribute?d=a[y]*o.data.stride+o.offset:d=a[y]*h;for(let M=0;M<h;M++)f[p++]=l[d++]}return new kt(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new c,n=this.index.array,i=this.attributes;for(let o in i){let a=i[o],l=t(a,n);e.setAttribute(o,l)}let s=this.morphAttributes;for(let o in s){let a=[],l=s[o];for(let h=0,u=l.length;h<u;h++){let f=l[h],d=t(f,n);a.push(d)}e.morphAttributes[o]=a}e.morphTargetsRelative=this.morphTargetsRelative;let r=this.groups;for(let o=0,a=r.length;o<a;o++){let l=r[o];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let a=this.parameters;for(let l in a)a[l]!==void 0&&(t[l]=a[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let a in n){let l=n[a];t.data.attributes[a]=l.toJSON(t.data)}let i={},s=!1;for(let a in this.morphAttributes){let l=this.morphAttributes[a],h=[];for(let u=0,f=l.length;u<f;u++){let d=l[u];h.push(d.toJSON(t.data))}h.length>0&&(i[a]=h,s=!0)}s&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let i=t.attributes;for(let l in i){let h=i[l];this.setAttribute(l,h.clone(e))}let s=t.morphAttributes;for(let l in s){let h=[],u=s[l];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;let r=t.groups;for(let l=0,h=r.length;l<h;l++){let u=r[l];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let a=t.boundingSphere;return a!==null&&(this.boundingSphere=a.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ul=new at,Vn=new Kn,qs=new le,Fl=new I,Ys=new I,Zs=new I,Ks=new I,Ao=new I,Js=new I,Ol=new I,$s=new I,Ct=class extends It{constructor(t=new Vt,e=new At){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(t,e){let n=this.geometry,i=n.attributes.position,s=n.morphAttributes.position,r=n.morphTargetsRelative;e.fromBufferAttribute(i,t);let o=this.morphTargetInfluences;if(s&&o){Js.set(0,0,0);for(let a=0,l=s.length;a<l;a++){let h=o[a],u=s[a];h!==0&&(Ao.fromBufferAttribute(u,t),r?Js.addScaledVector(Ao,h):Js.addScaledVector(Ao.sub(e),h))}e.add(Js)}return e}raycast(t,e){let n=this.geometry,i=this.material,s=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),qs.copy(n.boundingSphere),qs.applyMatrix4(s),Vn.copy(t.ray).recast(t.near),!(qs.containsPoint(Vn.origin)===!1&&(Vn.intersectSphere(qs,Fl)===null||Vn.origin.distanceToSquared(Fl)>(t.far-t.near)**2))&&(Ul.copy(s).invert(),Vn.copy(t.ray).applyMatrix4(Ul),!(n.boundingBox!==null&&Vn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Vn)))}_computeIntersections(t,e,n){let i,s=this.geometry,r=this.material,o=s.index,a=s.attributes.position,l=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,f=s.groups,d=s.drawRange;if(o!==null)if(Array.isArray(r))for(let p=0,y=f.length;p<y;p++){let g=f[p],M=r[g.materialIndex],A=Math.max(g.start,d.start),R=Math.min(o.count,Math.min(g.start+g.count,d.start+d.count));for(let T=A,C=R;T<C;T+=3){let S=o.getX(T),L=o.getX(T+1),D=o.getX(T+2);i=js(this,M,t,n,l,h,u,S,L,D),i&&(i.faceIndex=Math.floor(T/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let p=Math.max(0,d.start),y=Math.min(o.count,d.start+d.count);for(let g=p,M=y;g<M;g+=3){let A=o.getX(g),R=o.getX(g+1),T=o.getX(g+2);i=js(this,r,t,n,l,h,u,A,R,T),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}else if(a!==void 0)if(Array.isArray(r))for(let p=0,y=f.length;p<y;p++){let g=f[p],M=r[g.materialIndex],A=Math.max(g.start,d.start),R=Math.min(a.count,Math.min(g.start+g.count,d.start+d.count));for(let T=A,C=R;T<C;T+=3){let S=T,L=T+1,D=T+2;i=js(this,M,t,n,l,h,u,S,L,D),i&&(i.faceIndex=Math.floor(T/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let p=Math.max(0,d.start),y=Math.min(a.count,d.start+d.count);for(let g=p,M=y;g<M;g+=3){let A=g,R=g+1,T=g+2;i=js(this,r,t,n,l,h,u,A,R,T),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}}};function Ah(c,t,e,n,i,s,r,o){let a;if(t.side===cc?a=n.intersectTriangle(r,s,i,!0,o):a=n.intersectTriangle(i,s,r,t.side===Si,o),a===null)return null;$s.copy(o),$s.applyMatrix4(c.matrixWorld);let l=e.ray.origin.distanceTo($s);return l<e.near||l>e.far?null:{distance:l,point:$s.clone(),object:c}}function js(c,t,e,n,i,s,r,o,a,l){c.getVertexPosition(o,Ys),c.getVertexPosition(a,Zs),c.getVertexPosition(l,Ks);let h=Ah(c,t,e,n,Ys,Zs,Ks,Ol);if(h){let u=new I;Tn.getBarycoord(Ol,Ys,Zs,Ks,u),i&&(h.uv=Tn.getInterpolatedAttribute(i,o,a,l,u,new st)),s&&(h.uv1=Tn.getInterpolatedAttribute(s,o,a,l,u,new st)),r&&(h.normal=Tn.getInterpolatedAttribute(r,o,a,l,u,new I),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a:o,b:a,c:l,normal:new I,materialIndex:0};Tn.getNormal(Ys,Zs,Ks,f.normal),h.face=f,h.barycoord=u}return h}var Ae=class c extends Vt{constructor(t=1,e=1,n=1,i=1,s=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:s,depthSegments:r};let o=this;i=Math.floor(i),s=Math.floor(s),r=Math.floor(r);let a=[],l=[],h=[],u=[],f=0,d=0;p("z","y","x",-1,-1,n,e,t,r,s,0),p("z","y","x",1,-1,n,e,-t,r,s,1),p("x","z","y",1,1,t,n,e,i,r,2),p("x","z","y",1,-1,t,n,-e,i,r,3),p("x","y","z",1,-1,t,e,n,i,s,4),p("x","y","z",-1,-1,t,e,-n,i,s,5),this.setIndex(a),this.setAttribute("position",new Tt(l,3)),this.setAttribute("normal",new Tt(h,3)),this.setAttribute("uv",new Tt(u,2));function p(y,g,M,A,R,T,C,S,L,D,z){let W=T/L,q=C/D,Z=T/2,j=C/2,O=S/2,V=L+1,et=D+1,Y=0,J=0,dt=new I;for(let rt=0;rt<et;rt++){let ut=rt*q-j;for(let St=0;St<V;St++){let Lt=St*W-Z;dt[y]=Lt*A,dt[g]=ut*R,dt[M]=O,l.push(dt.x,dt.y,dt.z),dt[y]=0,dt[g]=0,dt[M]=S>0?1:-1,h.push(dt.x,dt.y,dt.z),u.push(St/L),u.push(1-rt/D),Y+=1}}for(let rt=0;rt<D;rt++)for(let ut=0;ut<L;ut++){let St=f+ut+V*rt,Lt=f+ut+V*(rt+1),ue=f+(ut+1)+V*(rt+1),$t=f+(ut+1)+V*rt;a.push(St,Lt,$t),a.push(Lt,ue,$t),J+=6}o.addGroup(d,J,z),d+=J,f+=Y}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new c(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function gc(c){let t={};for(let e in c){t[e]={};for(let n in c[e]){let i=c[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function se(c){let t={};for(let e=0;e<c.length;e++){let n=gc(c[e]);for(let i in n)t[i]=n[i]}return t}var ls=class extends It{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new at,this.projectionMatrix=new at,this.projectionMatrixInverse=new at,this.coordinateSystem=An,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},wn=new I,zl=new st,Bl=new st,Jn=class extends ls{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Ti*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(es*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ti*2*Math.atan(Math.tan(es*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){wn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(wn.x,wn.y).multiplyScalar(-t/wn.z),wn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(wn.x,wn.y).multiplyScalar(-t/wn.z)}getViewSize(t,e){return this.getViewBounds(t,zl,Bl),e.subVectors(Bl,zl)}setViewOffset(t,e,n,i,s,r){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(es*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,s=-.5*i,r=this.view;if(this.view!==null&&this.view.enabled){let a=r.fullWidth,l=r.fullHeight;s+=r.offsetX*i/a,e-=r.offsetY*n/l,i*=r.width/a,n*=r.height/l}let o=this.filmOffset;o!==0&&(s+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var xt=class extends It{constructor(){super(),this.isGroup=!0,this.type="Group"}};var Ai=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=fr,this.updateRanges=[],this.version=0,this.uuid=Se()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,s=this.stride;i<s;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Se()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Se()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},ee=new I,Ei=class c{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)ee.fromBufferAttribute(this,e),ee.applyMatrix4(t),this.setXYZ(e,ee.x,ee.y,ee.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ee.fromBufferAttribute(this,e),ee.applyNormalMatrix(t),this.setXYZ(e,ee.x,ee.y,ee.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ee.fromBufferAttribute(this,e),ee.transformDirection(t),this.setXYZ(e,ee.x,ee.y,ee.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=Fe(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=bt(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=bt(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=bt(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=bt(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=bt(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=Fe(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=Fe(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=Fe(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=Fe(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=bt(e,this.array),n=bt(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=bt(e,this.array),n=bt(n,this.array),i=bt(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=bt(e,this.array),n=bt(n,this.array),i=bt(i,this.array),s=bt(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=s,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[i+s])}return new kt(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new c(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[i+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}};var kl=new I,Vl=new te,Hl=new te,Eh=new I,Gl=new at,Qs=new I,Eo=new le,Wl=new at,Ro=new Kn,cs=class extends Ct{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Vo,this.bindMatrix=new at,this.bindMatrixInverse=new at,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new ie),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,Qs),this.boundingBox.expandByPoint(Qs)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new le),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,Qs),this.boundingSphere.expandByPoint(Qs)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}raycast(t,e){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Eo.copy(this.boundingSphere),Eo.applyMatrix4(i),t.ray.intersectsSphere(Eo)!==!1&&(Wl.copy(i).invert(),Ro.copy(t.ray).applyMatrix4(Wl),!(this.boundingBox!==null&&Ro.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,Ro)))}getVertexPosition(t,e){return super.getVertexPosition(t,e),this.applyBoneTransform(t,e),e}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new te,e=this.geometry.attributes.skinWeight;for(let n=0,i=e.count;n<i;n++){t.fromBufferAttribute(e,n);let s=1/t.manhattanLength();s!==1/0?t.multiplyScalar(s):t.set(1,0,0,0),e.setXYZW(n,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===Vo?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===hc?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let n=this.skeleton,i=this.geometry;Vl.fromBufferAttribute(i.attributes.skinIndex,t),Hl.fromBufferAttribute(i.attributes.skinWeight,t),kl.copy(e).applyMatrix4(this.bindMatrix),e.set(0,0,0);for(let s=0;s<4;s++){let r=Hl.getComponent(s);if(r!==0){let o=Vl.getComponent(s);Gl.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),e.addScaledVector(Eh.copy(kl).applyMatrix4(Gl),r)}}return e.applyMatrix4(this.bindMatrixInverse)}},Ri=class extends It{constructor(){super(),this.isBone=!0,this.type="Bone"}},hs=class extends we{constructor(t=null,e=1,n=1,i,s,r,o,a,l=wi,h=wi,u,f){super(null,r,o,a,l,h,i,s,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Xl=new at,Rh=new at,us=class c{constructor(t=[],e=[]){this.uuid=Se(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new at)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let n=new at;this.bones[t]&&n.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&n.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let t=this.bones,e=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let s=0,r=t.length;s<r;s++){let o=t[s]?t[s].matrixWorld:Rh;Xl.multiplyMatrices(o,e[s]),Xl.toArray(n,s*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new c(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let n=new hs(e,t,t,da,Or);return n.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=n,this}getBoneByName(t){for(let e=0,n=this.bones.length;e<n;e++){let i=this.bones[e];if(i.name===t)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let n=0,i=t.bones.length;n<i;n++){let s=t.bones[n],r=e[s];r===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",s),r=new Ri),this.bones.push(r),this.boneInverses.push(new at().fromArray(t.boneInverses[n]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,n=this.boneInverses;for(let i=0,s=e.length;i<s;i++){let r=e[i];t.bones.push(r.uuid);let o=n[i];t.boneInverses.push(o.toArray())}return t}},Rn=class extends kt{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},yi=new at,ql=new at,tr=[],Yl=new ie,Ch=new at,Ji=new Ct,$i=new le,ge=class extends Ct{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Rn(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Ch)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new ie),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,yi),Yl.copy(t.boundingBox).applyMatrix4(yi),this.boundingBox.union(Yl)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new le),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,yi),$i.copy(t.boundingSphere).applyMatrix4(yi),this.boundingSphere.union($i)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,s=n.length+1,r=t*s+1;for(let o=0;o<n.length;o++)n[o]=i[r+o]}raycast(t,e){let n=this.matrixWorld,i=this.count;if(Ji.geometry=this.geometry,Ji.material=this.material,Ji.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),$i.copy(this.boundingSphere),$i.applyMatrix4(n),t.ray.intersectsSphere($i)!==!1))for(let s=0;s<i;s++){this.getMatrixAt(s,yi),ql.multiplyMatrices(n,yi),Ji.matrixWorld=ql,Ji.raycast(t,tr);for(let r=0,o=tr.length;r<o;r++){let a=tr[r];a.instanceId=s,a.object=this,e.push(a)}tr.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Rn(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new hs(new Float32Array(i*this.count),i,this.count,uc,Or));let s=this.morphTexture.source.data.data,r=0;for(let l=0;l<n.length;l++)r+=n[l];let o=this.geometry.morphTargetsRelative?1:1-r,a=i*t;s[a]=o,s.set(n,a+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Co=new I,Ih=new I,Ph=new ft,an=class{constructor(t=new I(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=Co.subVectors(n,e).cross(Ih.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(Co),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let s=-(t.start.dot(this.normal)+this.constant)/i;return s<0||s>1?null:e.copy(t.start).addScaledVector(n,s)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Ph.getNormalMatrix(t),i=this.coplanarPoint(Co).applyMatrix4(t),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Hn=new le,Lh=new st(.5,.5),er=new I,vr=class{constructor(t=new an,e=new an,n=new an,i=new an,s=new an,r=new an){this.planes=[t,e,n,i,s,r]}set(t,e,n,i,s,r){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(s),o[5].copy(r),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=An,n=!1){let i=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],l=s[3],h=s[4],u=s[5],f=s[6],d=s[7],p=s[8],y=s[9],g=s[10],M=s[11],A=s[12],R=s[13],T=s[14],C=s[15];if(i[0].setComponents(l-r,d-h,M-p,C-A).normalize(),i[1].setComponents(l+r,d+h,M+p,C+A).normalize(),i[2].setComponents(l+o,d+u,M+y,C+R).normalize(),i[3].setComponents(l-o,d-u,M-y,C-R).normalize(),n)i[4].setComponents(a,f,g,T).normalize(),i[5].setComponents(l-a,d-f,M-g,C-T).normalize();else if(i[4].setComponents(l-a,d-f,M-g,C-T).normalize(),e===An)i[5].setComponents(l+a,d+f,M+g,C+T).normalize();else if(e===dr)i[5].setComponents(a,f,g,T).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Hn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Hn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Hn)}intersectsSprite(t){Hn.center.set(0,0,0);let e=Lh.distanceTo(t.center);return Hn.radius=.7071067811865476+e,Hn.applyMatrix4(t.matrixWorld),this.intersectsSphere(Hn)}intersectsSphere(t){let e=this.planes,n=t.center,i=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let i=e[n];if(er.x=i.normal.x>0?t.max.x:t.min.x,er.y=i.normal.y>0?t.max.y:t.min.y,er.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(er)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Cn=class extends Te{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new lt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},Mr=new I,br=new I,Zl=new at,ji=new Kn,nr=new le,Io=new I,Kl=new I,$n=class extends It{constructor(t=new Vt,e=new Cn){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let i=1,s=e.count;i<s;i++)Mr.fromBufferAttribute(e,i-1),br.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=Mr.distanceTo(br);t.setAttribute("lineDistance",new Tt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){let n=this.geometry,i=this.matrixWorld,s=t.params.Line.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),nr.copy(n.boundingSphere),nr.applyMatrix4(i),nr.radius+=s,t.ray.intersectsSphere(nr)===!1)return;Zl.copy(i).invert(),ji.copy(t.ray).applyMatrix4(Zl);let o=s/((this.scale.x+this.scale.y+this.scale.z)/3),a=o*o,l=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){let d=Math.max(0,r.start),p=Math.min(h.count,r.start+r.count);for(let y=d,g=p-1;y<g;y+=l){let M=h.getX(y),A=h.getX(y+1),R=ir(this,t,ji,a,M,A,y);R&&e.push(R)}if(this.isLineLoop){let y=h.getX(p-1),g=h.getX(d),M=ir(this,t,ji,a,y,g,p-1);M&&e.push(M)}}else{let d=Math.max(0,r.start),p=Math.min(f.count,r.start+r.count);for(let y=d,g=p-1;y<g;y+=l){let M=ir(this,t,ji,a,y,y+1,y);M&&e.push(M)}if(this.isLineLoop){let y=ir(this,t,ji,a,p-1,d,p-1);y&&e.push(y)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};function ir(c,t,e,n,i,s,r){let o=c.geometry.attributes.position;if(Mr.fromBufferAttribute(o,i),br.fromBufferAttribute(o,s),e.distanceSqToSegment(Mr,br,Io,Kl)>n)return;Io.applyMatrix4(c.matrixWorld);let l=t.ray.origin.distanceTo(Io);if(!(l<t.near||l>t.far))return{distance:l,point:Kl.clone().applyMatrix4(c.matrixWorld),index:r,face:null,faceIndex:null,barycoord:null,object:c}}var Jl=new I,$l=new I,jn=class extends $n{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let i=0,s=e.count;i<s;i+=2)Jl.fromBufferAttribute(e,i),$l.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+Jl.distanceTo($l);t.setAttribute("lineDistance",new Tt(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},fs=class extends $n{constructor(t,e){super(t,e),this.isLineLoop=!0,this.type="LineLoop"}},Ci=class extends Te{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new lt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},jl=new at,Xo=new Kn,sr=new le,rr=new I,ds=class extends It{constructor(t=new Vt,e=new Ci){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let n=this.geometry,i=this.matrixWorld,s=t.params.Points.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),sr.copy(n.boundingSphere),sr.applyMatrix4(i),sr.radius+=s,t.ray.intersectsSphere(sr)===!1)return;jl.copy(i).invert(),Xo.copy(t.ray).applyMatrix4(jl);let o=s/((this.scale.x+this.scale.y+this.scale.z)/3),a=o*o,l=n.index,u=n.attributes.position;if(l!==null){let f=Math.max(0,r.start),d=Math.min(l.count,r.start+r.count);for(let p=f,y=d;p<y;p++){let g=l.getX(p);rr.fromBufferAttribute(u,g),Ql(rr,g,a,i,t,e,this)}}else{let f=Math.max(0,r.start),d=Math.min(u.count,r.start+r.count);for(let p=f,y=d;p<y;p++)rr.fromBufferAttribute(u,p),Ql(rr,p,a,i,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};function Ql(c,t,e,n,i,s,r){let o=Xo.distanceSqToPoint(c);if(o<e){let a=new I;Xo.closestPointToPoint(c,a),a.applyMatrix4(n);let l=i.ray.origin.distanceTo(a);if(l<i.near||l>i.far)return;s.push({distance:l,distanceToRay:Math.sqrt(o),point:a,index:t,face:null,faceIndex:null,barycoord:null,object:r})}}var Qn=class extends we{constructor(t,e,n,i,s,r,o,a,l){super(t,e,n,i,s,r,o,a,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var In=class c extends Vt{constructor(t=1,e=1,n=1,i=32,s=1,r=!1,o=0,a=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a};let l=this;i=Math.floor(i),s=Math.floor(s);let h=[],u=[],f=[],d=[],p=0,y=[],g=n/2,M=0;A(),r===!1&&(t>0&&R(!0),e>0&&R(!1)),this.setIndex(h),this.setAttribute("position",new Tt(u,3)),this.setAttribute("normal",new Tt(f,3)),this.setAttribute("uv",new Tt(d,2));function A(){let T=new I,C=new I,S=0,L=(e-t)/n;for(let D=0;D<=s;D++){let z=[],W=D/s,q=W*(e-t)+t;for(let Z=0;Z<=i;Z++){let j=Z/i,O=j*a+o,V=Math.sin(O),et=Math.cos(O);C.x=q*V,C.y=-W*n+g,C.z=q*et,u.push(C.x,C.y,C.z),T.set(V,L,et).normalize(),f.push(T.x,T.y,T.z),d.push(j,1-W),z.push(p++)}y.push(z)}for(let D=0;D<i;D++)for(let z=0;z<s;z++){let W=y[z][D],q=y[z+1][D],Z=y[z+1][D+1],j=y[z][D+1];(t>0||z!==0)&&(h.push(W,q,j),S+=3),(e>0||z!==s-1)&&(h.push(q,Z,j),S+=3)}l.addGroup(M,S,0),M+=S}function R(T){let C=p,S=new st,L=new I,D=0,z=T===!0?t:e,W=T===!0?1:-1;for(let Z=1;Z<=i;Z++)u.push(0,g*W,0),f.push(0,W,0),d.push(.5,.5),p++;let q=p;for(let Z=0;Z<=i;Z++){let O=Z/i*a+o,V=Math.cos(O),et=Math.sin(O);L.x=z*et,L.y=g*W,L.z=z*V,u.push(L.x,L.y,L.z),f.push(0,W,0),S.x=V*.5+.5,S.y=et*.5*W+.5,d.push(S.x,S.y),p++}for(let Z=0;Z<i;Z++){let j=C+Z,O=q+Z;T===!0?h.push(O,O+1,j):h.push(O+1,O,j),D+=3}l.addGroup(M,D,T===!0?1:2),M+=D}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new c(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var xe=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,i=this.getPoint(0),s=0;e.push(0);for(let r=1;r<=t;r++)n=this.getPoint(r/t),s+=n.distanceTo(i),e.push(s),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),i=0,s=n.length,r;e?r=e:r=t*n[s-1];let o=0,a=s-1,l;for(;o<=a;)if(i=Math.floor(o+(a-o)/2),l=n[i]-r,l<0)o=i+1;else if(l>0)a=i-1;else{a=i;break}if(i=a,n[i]===r)return i/(s-1);let h=n[i],f=n[i+1]-h,d=(r-h)/f;return(i+d)/(s-1)}getTangent(t,e){let i=t-1e-4,s=t+1e-4;i<0&&(i=0),s>1&&(s=1);let r=this.getPoint(i),o=this.getPoint(s),a=e||(r.isVector2?new st:new I);return a.copy(o).sub(r).normalize(),a}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new I,i=[],s=[],r=[],o=new I,a=new at;for(let d=0;d<=t;d++){let p=d/t;i[d]=this.getTangentAt(p,new I)}s[0]=new I,r[0]=new I;let l=Number.MAX_VALUE,h=Math.abs(i[0].x),u=Math.abs(i[0].y),f=Math.abs(i[0].z);h<=l&&(l=h,n.set(1,0,0)),u<=l&&(l=u,n.set(0,1,0)),f<=l&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),s[0].crossVectors(i[0],o),r[0].crossVectors(i[0],s[0]);for(let d=1;d<=t;d++){if(s[d]=s[d-1].clone(),r[d]=r[d-1].clone(),o.crossVectors(i[d-1],i[d]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos(pt(i[d-1].dot(i[d]),-1,1));s[d].applyMatrix4(a.makeRotationAxis(o,p))}r[d].crossVectors(i[d],s[d])}if(e===!0){let d=Math.acos(pt(s[0].dot(s[t]),-1,1));d/=t,i[0].dot(o.crossVectors(s[0],s[t]))>0&&(d=-d);for(let p=1;p<=t;p++)s[p].applyMatrix4(a.makeRotationAxis(i[p],d*p)),r[p].crossVectors(i[p],s[p])}return{tangents:i,normals:s,binormals:r}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},Ii=class extends xe{constructor(t=0,e=0,n=1,i=1,s=0,r=Math.PI*2,o=!1,a=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=s,this.aEndAngle=r,this.aClockwise=o,this.aRotation=a}getPoint(t,e=new st){let n=e,i=Math.PI*2,s=this.aEndAngle-this.aStartAngle,r=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=i;for(;s>i;)s-=i;s<Number.EPSILON&&(r?s=0:s=i),this.aClockwise===!0&&!r&&(s===i?s=-i:s=s-i);let o=this.aStartAngle+t*s,a=this.aX+this.xRadius*Math.cos(o),l=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=a-this.aX,d=l-this.aY;a=f*h-d*u+this.aX,l=f*u+d*h+this.aY}return n.set(a,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Sr=class extends Ii{constructor(t,e,n,i,s,r){super(t,e,n,n,i,s,r),this.isArcCurve=!0,this.type="ArcCurve"}};function ya(){let c=0,t=0,e=0,n=0;function i(s,r,o,a){c=s,t=o,e=-3*s+3*r-2*o-a,n=2*s-2*r+o+a}return{initCatmullRom:function(s,r,o,a,l){i(r,o,l*(o-s),l*(a-r))},initNonuniformCatmullRom:function(s,r,o,a,l,h,u){let f=(r-s)/l-(o-s)/(l+h)+(o-r)/h,d=(o-r)/h-(a-r)/(h+u)+(a-o)/u;f*=h,d*=h,i(r,o,f,d)},calc:function(s){let r=s*s,o=r*s;return c+t*s+e*r+n*o}}}var or=new I,Po=new ya,Lo=new ya,Do=new ya,wr=class extends xe{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new I){let n=e,i=this.points,s=i.length,r=(s-(this.closed?0:1))*t,o=Math.floor(r),a=r-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/s)+1)*s:a===0&&o===s-1&&(o=s-2,a=1);let l,h;this.closed||o>0?l=i[(o-1)%s]:(or.subVectors(i[0],i[1]).add(i[0]),l=or);let u=i[o%s],f=i[(o+1)%s];if(this.closed||o+2<s?h=i[(o+2)%s]:(or.subVectors(i[s-1],i[s-2]).add(i[s-1]),h=or),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,p=Math.pow(l.distanceToSquared(u),d),y=Math.pow(u.distanceToSquared(f),d),g=Math.pow(f.distanceToSquared(h),d);y<1e-4&&(y=1),p<1e-4&&(p=y),g<1e-4&&(g=y),Po.initNonuniformCatmullRom(l.x,u.x,f.x,h.x,p,y,g),Lo.initNonuniformCatmullRom(l.y,u.y,f.y,h.y,p,y,g),Do.initNonuniformCatmullRom(l.z,u.z,f.z,h.z,p,y,g)}else this.curveType==="catmullrom"&&(Po.initCatmullRom(l.x,u.x,f.x,h.x,this.tension),Lo.initCatmullRom(l.y,u.y,f.y,h.y,this.tension),Do.initCatmullRom(l.z,u.z,f.z,h.z,this.tension));return n.set(Po.calc(a),Lo.calc(a),Do.calc(a)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new I().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function tc(c,t,e,n,i){let s=(n-t)*.5,r=(i-e)*.5,o=c*c,a=c*o;return(2*e-2*n+s+r)*a+(-3*e+3*n-2*s-r)*o+s*c+e}function Dh(c,t){let e=1-c;return e*e*t}function Nh(c,t){return 2*(1-c)*c*t}function Uh(c,t){return c*c*t}function is(c,t,e,n){return Dh(c,t)+Nh(c,e)+Uh(c,n)}function Fh(c,t){let e=1-c;return e*e*e*t}function Oh(c,t){let e=1-c;return 3*e*e*c*t}function zh(c,t){return 3*(1-c)*c*c*t}function Bh(c,t){return c*c*c*t}function ss(c,t,e,n,i){return Fh(c,t)+Oh(c,e)+zh(c,n)+Bh(c,i)}var ps=class extends xe{constructor(t=new st,e=new st,n=new st,i=new st){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new st){let n=e,i=this.v0,s=this.v1,r=this.v2,o=this.v3;return n.set(ss(t,i.x,s.x,r.x,o.x),ss(t,i.y,s.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Tr=class extends xe{constructor(t=new I,e=new I,n=new I,i=new I){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new I){let n=e,i=this.v0,s=this.v1,r=this.v2,o=this.v3;return n.set(ss(t,i.x,s.x,r.x,o.x),ss(t,i.y,s.y,r.y,o.y),ss(t,i.z,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},ms=class extends xe{constructor(t=new st,e=new st){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new st){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new st){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ar=class extends xe{constructor(t=new I,e=new I){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new I){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new I){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},gs=class extends xe{constructor(t=new st,e=new st,n=new st){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new st){let n=e,i=this.v0,s=this.v1,r=this.v2;return n.set(is(t,i.x,s.x,r.x),is(t,i.y,s.y,r.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Er=class extends xe{constructor(t=new I,e=new I,n=new I){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new I){let n=e,i=this.v0,s=this.v1,r=this.v2;return n.set(is(t,i.x,s.x,r.x),is(t,i.y,s.y,r.y),is(t,i.z,s.z,r.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},xs=class extends xe{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new st){let n=e,i=this.points,s=(i.length-1)*t,r=Math.floor(s),o=s-r,a=i[r===0?r:r-1],l=i[r],h=i[r>i.length-2?i.length-1:r+1],u=i[r>i.length-3?i.length-1:r+2];return n.set(tc(o,a.x,l.x,h.x,u.x),tc(o,a.y,l.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new st().fromArray(i))}return this}},ec=Object.freeze({__proto__:null,ArcCurve:Sr,CatmullRomCurve3:wr,CubicBezierCurve:ps,CubicBezierCurve3:Tr,EllipseCurve:Ii,LineCurve:ms,LineCurve3:Ar,QuadraticBezierCurve:gs,QuadraticBezierCurve3:Er,SplineCurve:xs}),Rr=class extends xe{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new ec[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),i=this.getCurveLengths(),s=0;for(;s<i.length;){if(i[s]>=n){let r=i[s]-n,o=this.curves[s],a=o.getLength(),l=a===0?0:1-r/a;return o.getPointAt(l,e)}s++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let i=0,s=this.curves;i<s.length;i++){let r=s[i],o=r.isEllipseCurve?t*2:r.isLineCurve||r.isLineCurve3?1:r.isSplineCurve?t*r.points.length:t,a=r.getPoints(o);for(let l=0;l<a.length;l++){let h=a[l];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let i=t.curves[e];this.curves.push(new ec[i.type]().fromJSON(i))}return this}},_s=class extends Rr{constructor(t){super(),this.type="Path",this.currentPoint=new st,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new ms(this.currentPoint.clone(),new st(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){let s=new gs(this.currentPoint.clone(),new st(t,e),new st(n,i));return this.curves.push(s),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,s,r){let o=new ps(this.currentPoint.clone(),new st(t,e),new st(n,i),new st(s,r));return this.curves.push(o),this.currentPoint.set(s,r),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new xs(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,s,r){let o=this.currentPoint.x,a=this.currentPoint.y;return this.absarc(t+o,e+a,n,i,s,r),this}absarc(t,e,n,i,s,r){return this.absellipse(t,e,n,n,i,s,r),this}ellipse(t,e,n,i,s,r,o,a){let l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+l,e+h,n,i,s,r,o,a),this}absellipse(t,e,n,i,s,r,o,a){let l=new Ii(t,e,n,i,s,r,o,a);if(this.curves.length>0){let u=l.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(l);let h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},Pi=class extends _s{constructor(t){super(t),this.uuid=Se(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,i=this.holes.length;n<i;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let i=t.holes[e];this.holes.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let i=this.holes[e];t.holes.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let i=t.holes[e];this.holes.push(new _s().fromJSON(i))}return this}};function kh(c,t,e=2){let n=t&&t.length,i=n?t[0]*e:c.length,s=xc(c,0,i,e,!0),r=[];if(!s||s.next===s.prev)return r;let o,a,l;if(n&&(s=Xh(c,t,s,e)),c.length>80*e){o=1/0,a=1/0;let h=-1/0,u=-1/0;for(let f=e;f<i;f+=e){let d=c[f],p=c[f+1];d<o&&(o=d),p<a&&(a=p),d>h&&(h=d),p>u&&(u=p)}l=Math.max(h-o,u-a),l=l!==0?32767/l:0}return ys(s,r,e,o,a,l,0),r}function xc(c,t,e,n,i){let s;if(i===nu(c,t,e,n)>0)for(let r=t;r<e;r+=n)s=nc(r/n|0,c[r],c[r+1],s);else for(let r=e-n;r>=t;r-=n)s=nc(r/n|0,c[r],c[r+1],s);return s&&Li(s,s.next)&&(Ms(s),s=s.next),s}function ti(c,t){if(!c)return c;t||(t=c);let e=c,n;do if(n=!1,!e.steiner&&(Li(e,e.next)||Dt(e.prev,e,e.next)===0)){if(Ms(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function ys(c,t,e,n,i,s,r){if(!c)return;!r&&s&&Jh(c,n,i,s);let o=c;for(;c.prev!==c.next;){let a=c.prev,l=c.next;if(s?Hh(c,n,i,s):Vh(c)){t.push(a.i,c.i,l.i),Ms(c),c=l.next,o=l.next;continue}if(c=l,c===o){r?r===1?(c=Gh(ti(c),t),ys(c,t,e,n,i,s,2)):r===2&&Wh(c,t,e,n,i,s):ys(ti(c),t,e,n,i,s,1);break}}}function Vh(c){let t=c.prev,e=c,n=c.next;if(Dt(t,e,n)>=0)return!1;let i=t.x,s=e.x,r=n.x,o=t.y,a=e.y,l=n.y,h=Math.min(i,s,r),u=Math.min(o,a,l),f=Math.max(i,s,r),d=Math.max(o,a,l),p=n.next;for(;p!==t;){if(p.x>=h&&p.x<=f&&p.y>=u&&p.y<=d&&ts(i,o,s,a,r,l,p.x,p.y)&&Dt(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function Hh(c,t,e,n){let i=c.prev,s=c,r=c.next;if(Dt(i,s,r)>=0)return!1;let o=i.x,a=s.x,l=r.x,h=i.y,u=s.y,f=r.y,d=Math.min(o,a,l),p=Math.min(h,u,f),y=Math.max(o,a,l),g=Math.max(h,u,f),M=qo(d,p,t,e,n),A=qo(y,g,t,e,n),R=c.prevZ,T=c.nextZ;for(;R&&R.z>=M&&T&&T.z<=A;){if(R.x>=d&&R.x<=y&&R.y>=p&&R.y<=g&&R!==i&&R!==r&&ts(o,h,a,u,l,f,R.x,R.y)&&Dt(R.prev,R,R.next)>=0||(R=R.prevZ,T.x>=d&&T.x<=y&&T.y>=p&&T.y<=g&&T!==i&&T!==r&&ts(o,h,a,u,l,f,T.x,T.y)&&Dt(T.prev,T,T.next)>=0))return!1;T=T.nextZ}for(;R&&R.z>=M;){if(R.x>=d&&R.x<=y&&R.y>=p&&R.y<=g&&R!==i&&R!==r&&ts(o,h,a,u,l,f,R.x,R.y)&&Dt(R.prev,R,R.next)>=0)return!1;R=R.prevZ}for(;T&&T.z<=A;){if(T.x>=d&&T.x<=y&&T.y>=p&&T.y<=g&&T!==i&&T!==r&&ts(o,h,a,u,l,f,T.x,T.y)&&Dt(T.prev,T,T.next)>=0)return!1;T=T.nextZ}return!0}function Gh(c,t){let e=c;do{let n=e.prev,i=e.next.next;!Li(n,i)&&yc(n,e,e.next,i)&&vs(n,i)&&vs(i,n)&&(t.push(n.i,e.i,i.i),Ms(e),Ms(e.next),e=c=i),e=e.next}while(e!==c);return ti(e)}function Wh(c,t,e,n,i,s){let r=c;do{let o=r.next.next;for(;o!==r.prev;){if(r.i!==o.i&&Qh(r,o)){let a=vc(r,o);r=ti(r,r.next),a=ti(a,a.next),ys(r,t,e,n,i,s,0),ys(a,t,e,n,i,s,0);return}o=o.next}r=r.next}while(r!==c)}function Xh(c,t,e,n){let i=[];for(let s=0,r=t.length;s<r;s++){let o=t[s]*n,a=s<r-1?t[s+1]*n:c.length,l=xc(c,o,a,n,!1);l===l.next&&(l.steiner=!0),i.push(jh(l))}i.sort(qh);for(let s=0;s<i.length;s++)e=Yh(i[s],e);return e}function qh(c,t){let e=c.x-t.x;if(e===0&&(e=c.y-t.y,e===0)){let n=(c.next.y-c.y)/(c.next.x-c.x),i=(t.next.y-t.y)/(t.next.x-t.x);e=n-i}return e}function Yh(c,t){let e=Zh(c,t);if(!e)return t;let n=vc(e,c);return ti(n,n.next),ti(e,e.next)}function Zh(c,t){let e=t,n=c.x,i=c.y,s=-1/0,r;if(Li(c,e))return e;do{if(Li(c,e.next))return e.next;if(i<=e.y&&i>=e.next.y&&e.next.y!==e.y){let u=e.x+(i-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=n&&u>s&&(s=u,r=e.x<e.next.x?e:e.next,u===n))return r}e=e.next}while(e!==t);if(!r)return null;let o=r,a=r.x,l=r.y,h=1/0;e=r;do{if(n>=e.x&&e.x>=a&&n!==e.x&&_c(i<l?n:s,i,a,l,i<l?s:n,i,e.x,e.y)){let u=Math.abs(i-e.y)/(n-e.x);vs(e,c)&&(u<h||u===h&&(e.x>r.x||e.x===r.x&&Kh(r,e)))&&(r=e,h=u)}e=e.next}while(e!==o);return r}function Kh(c,t){return Dt(c.prev,c,t.prev)<0&&Dt(t.next,c,c.next)<0}function Jh(c,t,e,n){let i=c;do i.z===0&&(i.z=qo(i.x,i.y,t,e,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==c);i.prevZ.nextZ=null,i.prevZ=null,$h(i)}function $h(c){let t,e=1;do{let n=c,i;c=null;let s=null;for(t=0;n;){t++;let r=n,o=0;for(let l=0;l<e&&(o++,r=r.nextZ,!!r);l++);let a=e;for(;o>0||a>0&&r;)o!==0&&(a===0||!r||n.z<=r.z)?(i=n,n=n.nextZ,o--):(i=r,r=r.nextZ,a--),s?s.nextZ=i:c=i,i.prevZ=s,s=i;n=r}s.nextZ=null,e*=2}while(t>1);return c}function qo(c,t,e,n,i){return c=(c-e)*i|0,t=(t-n)*i|0,c=(c|c<<8)&16711935,c=(c|c<<4)&252645135,c=(c|c<<2)&858993459,c=(c|c<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,c|t<<1}function jh(c){let t=c,e=c;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==c);return e}function _c(c,t,e,n,i,s,r,o){return(i-r)*(t-o)>=(c-r)*(s-o)&&(c-r)*(n-o)>=(e-r)*(t-o)&&(e-r)*(s-o)>=(i-r)*(n-o)}function ts(c,t,e,n,i,s,r,o){return!(c===r&&t===o)&&_c(c,t,e,n,i,s,r,o)}function Qh(c,t){return c.next.i!==t.i&&c.prev.i!==t.i&&!tu(c,t)&&(vs(c,t)&&vs(t,c)&&eu(c,t)&&(Dt(c.prev,c,t.prev)||Dt(c,t.prev,t))||Li(c,t)&&Dt(c.prev,c,c.next)>0&&Dt(t.prev,t,t.next)>0)}function Dt(c,t,e){return(t.y-c.y)*(e.x-t.x)-(t.x-c.x)*(e.y-t.y)}function Li(c,t){return c.x===t.x&&c.y===t.y}function yc(c,t,e,n){let i=lr(Dt(c,t,e)),s=lr(Dt(c,t,n)),r=lr(Dt(e,n,c)),o=lr(Dt(e,n,t));return!!(i!==s&&r!==o||i===0&&ar(c,e,t)||s===0&&ar(c,n,t)||r===0&&ar(e,c,n)||o===0&&ar(e,t,n))}function ar(c,t,e){return t.x<=Math.max(c.x,e.x)&&t.x>=Math.min(c.x,e.x)&&t.y<=Math.max(c.y,e.y)&&t.y>=Math.min(c.y,e.y)}function lr(c){return c>0?1:c<0?-1:0}function tu(c,t){let e=c;do{if(e.i!==c.i&&e.next.i!==c.i&&e.i!==t.i&&e.next.i!==t.i&&yc(e,e.next,c,t))return!0;e=e.next}while(e!==c);return!1}function vs(c,t){return Dt(c.prev,c,c.next)<0?Dt(c,t,c.next)>=0&&Dt(c,c.prev,t)>=0:Dt(c,t,c.prev)<0||Dt(c,c.next,t)<0}function eu(c,t){let e=c,n=!1,i=(c.x+t.x)/2,s=(c.y+t.y)/2;do e.y>s!=e.next.y>s&&e.next.y!==e.y&&i<(e.next.x-e.x)*(s-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==c);return n}function vc(c,t){let e=Yo(c.i,c.x,c.y),n=Yo(t.i,t.x,t.y),i=c.next,s=t.prev;return c.next=t,t.prev=c,e.next=i,i.prev=e,n.next=e,e.prev=n,s.next=n,n.prev=s,n}function nc(c,t,e,n){let i=Yo(c,t,e);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function Ms(c){c.next.prev=c.prev,c.prev.next=c.next,c.prevZ&&(c.prevZ.nextZ=c.nextZ),c.nextZ&&(c.nextZ.prevZ=c.prevZ)}function Yo(c,t,e){return{i:c,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function nu(c,t,e,n){let i=0;for(let s=t,r=e-n;s<e;s+=n)i+=(c[r]-c[s])*(c[s+1]+c[r+1]),r=s;return i}var Zo=class{static triangulate(t,e,n=2){return kh(t,e,n)}},bi=class c{static area(t){let e=t.length,n=0;for(let i=e-1,s=0;s<e;i=s++)n+=t[i].x*t[s].y-t[s].x*t[i].y;return n*.5}static isClockWise(t){return c.area(t)<0}static triangulateShape(t,e){let n=[],i=[],s=[];ic(t),sc(n,t);let r=t.length;e.forEach(ic);for(let a=0;a<e.length;a++)i.push(r),r+=e[a].length,sc(n,e[a]);let o=Zo.triangulate(n,i);for(let a=0;a<o.length;a+=3)s.push(o.slice(a,a+3));return s}};function ic(c){let t=c.length;t>2&&c[t-1].equals(c[0])&&c.pop()}function sc(c,t){for(let e=0;e<t.length;e++)c.push(t[e].x),c.push(t[e].y)}var Zt=class c extends Vt{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};let s=t/2,r=e/2,o=Math.floor(n),a=Math.floor(i),l=o+1,h=a+1,u=t/o,f=e/a,d=[],p=[],y=[],g=[];for(let M=0;M<h;M++){let A=M*f-r;for(let R=0;R<l;R++){let T=R*u-s;p.push(T,-A,0),y.push(0,0,1),g.push(R/o),g.push(1-M/a)}}for(let M=0;M<a;M++)for(let A=0;A<o;A++){let R=A+l*M,T=A+l*(M+1),C=A+1+l*(M+1),S=A+1+l*M;d.push(R,T,S),d.push(T,C,S)}this.setIndex(d),this.setAttribute("position",new Tt(p,3)),this.setAttribute("normal",new Tt(y,3)),this.setAttribute("uv",new Tt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new c(t.width,t.height,t.widthSegments,t.heightSegments)}};var bs=class c extends Vt{constructor(t=new Pi([new st(0,.5),new st(-.5,-.5),new st(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};let n=[],i=[],s=[],r=[],o=0,a=0;if(Array.isArray(t)===!1)l(t);else for(let h=0;h<t.length;h++)l(t[h]),this.addGroup(o,a,h),o+=a,a=0;this.setIndex(n),this.setAttribute("position",new Tt(i,3)),this.setAttribute("normal",new Tt(s,3)),this.setAttribute("uv",new Tt(r,2));function l(h){let u=i.length/3,f=h.extractPoints(e),d=f.shape,p=f.holes;bi.isClockWise(d)===!1&&(d=d.reverse());for(let g=0,M=p.length;g<M;g++){let A=p[g];bi.isClockWise(A)===!0&&(p[g]=A.reverse())}let y=bi.triangulateShape(d,p);for(let g=0,M=p.length;g<M;g++){let A=p[g];d=d.concat(A)}for(let g=0,M=d.length;g<M;g++){let A=d[g];i.push(A.x,A.y,0),s.push(0,0,1),r.push(A.x,A.y)}for(let g=0,M=y.length;g<M;g++){let A=y[g],R=A[0]+u,T=A[1]+u,C=A[2]+u;n.push(R,T,C),a+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes;return iu(e,t)}static fromJSON(t,e){let n=[];for(let i=0,s=t.shapes.length;i<s;i++){let r=e[t.shapes[i]];n.push(r)}return new c(n,t.curveSegments)}};function iu(c,t){if(t.shapes=[],Array.isArray(c))for(let e=0,n=c.length;e<n;e++){let i=c[e];t.shapes.push(i.uuid)}else t.shapes.push(c.uuid);return t}var We=class c extends Vt{constructor(t=1,e=32,n=16,i=0,s=Math.PI*2,r=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:s,thetaStart:r,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let a=Math.min(r+o,Math.PI),l=0,h=[],u=new I,f=new I,d=[],p=[],y=[],g=[];for(let M=0;M<=n;M++){let A=[],R=M/n,T=0;M===0&&r===0?T=.5/e:M===n&&a===Math.PI&&(T=-.5/e);for(let C=0;C<=e;C++){let S=C/e;u.x=-t*Math.cos(i+S*s)*Math.sin(r+R*o),u.y=t*Math.cos(r+R*o),u.z=t*Math.sin(i+S*s)*Math.sin(r+R*o),p.push(u.x,u.y,u.z),f.copy(u).normalize(),y.push(f.x,f.y,f.z),g.push(S+T,1-R),A.push(l++)}h.push(A)}for(let M=0;M<n;M++)for(let A=0;A<e;A++){let R=h[M][A+1],T=h[M][A],C=h[M+1][A],S=h[M+1][A+1];(M!==0||r>0)&&d.push(R,T,S),(M!==n-1||a<Math.PI)&&d.push(T,C,S)}this.setIndex(d),this.setAttribute("position",new Tt(p,3)),this.setAttribute("normal",new Tt(y,3)),this.setAttribute("uv",new Tt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new c(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var ze=class extends Te{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new lt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new lt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ma,this.normalScale=new st(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Oe,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},ce=class extends ze{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new st(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return pt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new lt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new lt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new lt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}};var Di=class extends Te{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new lt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new lt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ma,this.normalScale=new st(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Oe,this.combine=aa,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};function cr(c,t){return!c||c.constructor===t?c:typeof t.BYTES_PER_ELEMENT=="number"?new t(c):Array.prototype.slice.call(c)}function su(c){return ArrayBuffer.isView(c)&&!(c instanceof DataView)}function ru(c){function t(i,s){return c[i]-c[s]}let e=c.length,n=new Array(e);for(let i=0;i!==e;++i)n[i]=i;return n.sort(t),n}function rc(c,t,e){let n=c.length,i=new c.constructor(n);for(let s=0,r=0;r!==n;++s){let o=e[s]*t;for(let a=0;a!==t;++a)i[r++]=c[o+a]}return i}function Mc(c,t,e,n){let i=1,s=c[0];for(;s!==void 0&&s[n]===void 0;)s=c[i++];if(s===void 0)return;let r=s[n];if(r!==void 0)if(Array.isArray(r))do r=s[n],r!==void 0&&(t.push(s.time),e.push(...r)),s=c[i++];while(s!==void 0);else if(r.toArray!==void 0)do r=s[n],r!==void 0&&(t.push(s.time),r.toArray(e,e.length)),s=c[i++];while(s!==void 0);else do r=s[n],r!==void 0&&(t.push(s.time),e.push(r)),s=c[i++];while(s!==void 0)}var hn=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],s=e[n-1];t:{e:{let r;n:{i:if(!(t<i)){for(let o=n+2;;){if(i===void 0){if(t<s)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(s=i,i=e[++n],t<i)break e}r=e.length;break n}if(!(t>=s)){let o=e[1];t<o&&(n=2,s=o);for(let a=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(i=s,s=e[--n-1],t>=s)break e}r=n,n=0;break n}break t}for(;n<r;){let o=n+r>>>1;t<e[o]?r=o:n=o+1}if(i=e[n],s=e[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=t*i;for(let r=0;r!==i;++r)e[r]=n[s+r];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Cr=class extends hn{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Xn,endingEnd:Xn}}intervalChanged_(t,e,n){let i=this.parameterPositions,s=t-2,r=t+1,o=i[s],a=i[r];if(o===void 0)switch(this.getSettings_().endingStart){case qn:s=t,o=2*e-n;break;case as:s=i.length-2,o=e+i[s]-i[s+1];break;default:s=t,o=n}if(a===void 0)switch(this.getSettings_().endingEnd){case qn:r=t,a=2*n-e;break;case as:r=1,a=n+i[1]-i[0];break;default:r=t-1,a=e}let l=(n-e)*.5,h=this.valueSize;this._weightPrev=l/(e-o),this._weightNext=l/(a-n),this._offsetPrev=s*h,this._offsetNext=r*h}interpolate_(t,e,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,a=t*o,l=a-o,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,p=(n-e)/(i-e),y=p*p,g=y*p,M=-f*g+2*f*y-f*p,A=(1+f)*g+(-1.5-2*f)*y+(-.5+f)*p+1,R=(-1-d)*g+(1.5+d)*y+.5*p,T=d*g-d*y;for(let C=0;C!==o;++C)s[C]=M*r[h+C]+A*r[l+C]+R*r[a+C]+T*r[u+C];return s}},Ss=class extends hn{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,a=t*o,l=a-o,h=(n-e)/(i-e),u=1-h;for(let f=0;f!==o;++f)s[f]=r[l+f]*u+r[a+f]*h;return s}},Ir=class extends hn{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},he=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=cr(e,this.TimeBufferType),this.values=cr(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:cr(t.times,Array),values:cr(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Ir(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Ss(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Cr(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Yn:e=this.InterpolantFactoryMethodDiscrete;break;case Zn:e=this.InterpolantFactoryMethodLinear;break;case hr:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Yn;case this.InterpolantFactoryMethodLinear:return Zn;case this.InterpolantFactoryMethodSmooth:return hr}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t}return this}trim(t,e){let n=this.times,i=n.length,s=0,r=i-1;for(;s!==i&&n[s]<t;)++s;for(;r!==-1&&n[r]>e;)--r;if(++r,s!==0||r!==i){s>=r&&(r=Math.max(r,1),s=r-1);let o=this.getValueSize();this.times=n.slice(s,r),this.values=this.values.slice(s*o,r*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let r=null;for(let o=0;o!==s;o++){let a=n[o];if(typeof a=="number"&&isNaN(a)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,a),t=!1;break}if(r!==null&&r>a){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,a,r),t=!1;break}r=a}if(i!==void 0&&su(i))for(let o=0,a=i.length;o!==a;++o){let l=i[o];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===hr,s=t.length-1,r=1;for(let o=1;o<s;++o){let a=!1,l=t[o],h=t[o+1];if(l!==h&&(o!==1||l!==t[0]))if(i)a=!0;else{let u=o*n,f=u-n,d=u+n;for(let p=0;p!==n;++p){let y=e[u+p];if(y!==e[f+p]||y!==e[d+p]){a=!0;break}}}if(a){if(o!==r){t[r]=t[o];let u=o*n,f=r*n;for(let d=0;d!==n;++d)e[f+d]=e[u+d]}++r}}if(s>0){t[r]=t[s];for(let o=s*n,a=r*n,l=0;l!==n;++l)e[a+l]=e[o+l];++r}return r!==t.length?(this.times=t.slice(0,r),this.values=e.slice(0,r*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,i}};he.prototype.ValueTypeName="";he.prototype.TimeBufferType=Float32Array;he.prototype.ValueBufferType=Float32Array;he.prototype.DefaultInterpolation=Zn;var un=class extends he{constructor(t,e,n){super(t,e,n)}};un.prototype.ValueTypeName="bool";un.prototype.ValueBufferType=Array;un.prototype.DefaultInterpolation=Yn;un.prototype.InterpolantFactoryMethodLinear=void 0;un.prototype.InterpolantFactoryMethodSmooth=void 0;var ws=class extends he{constructor(t,e,n,i){super(t,e,n,i)}};ws.prototype.ValueTypeName="color";var Xe=class extends he{constructor(t,e,n,i){super(t,e,n,i)}};Xe.prototype.ValueTypeName="number";var Pr=class extends hn{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,a=(n-e)/(i-e),l=t*o;for(let h=l+o;l!==h;l+=4)Bt.slerpFlat(s,0,r,l-o,r,l,a);return s}},qe=class extends he{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new Pr(this.times,this.values,this.getValueSize(),t)}};qe.prototype.ValueTypeName="quaternion";qe.prototype.InterpolantFactoryMethodSmooth=void 0;var fn=class extends he{constructor(t,e,n){super(t,e,n)}};fn.prototype.ValueTypeName="string";fn.prototype.ValueBufferType=Array;fn.prototype.DefaultInterpolation=Yn;fn.prototype.InterpolantFactoryMethodLinear=void 0;fn.prototype.InterpolantFactoryMethodSmooth=void 0;var Ye=class extends he{constructor(t,e,n,i){super(t,e,n,i)}};Ye.prototype.ValueTypeName="vector";var ei=class{constructor(t="",e=-1,n=[],i=kr){this.name=t,this.tracks=n,this.duration=e,this.blendMode=i,this.uuid=Se(),this.userData={},this.duration<0&&this.resetDuration()}static parse(t){let e=[],n=t.tracks,i=1/(t.fps||1);for(let r=0,o=n.length;r!==o;++r)e.push(au(n[r]).scale(i));let s=new this(t.name,t.duration,e,t.blendMode);return s.uuid=t.uuid,s.userData=JSON.parse(t.userData||"{}"),s}static toJSON(t){let e=[],n=t.tracks,i={name:t.name,duration:t.duration,tracks:e,uuid:t.uuid,blendMode:t.blendMode,userData:JSON.stringify(t.userData)};for(let s=0,r=n.length;s!==r;++s)e.push(he.toJSON(n[s]));return i}static CreateFromMorphTargetSequence(t,e,n,i){let s=e.length,r=[];for(let o=0;o<s;o++){let a=[],l=[];a.push((o+s-1)%s,o,(o+1)%s),l.push(0,1,0);let h=ru(a);a=rc(a,1,h),l=rc(l,1,h),!i&&a[0]===0&&(a.push(s),l.push(l[0])),r.push(new Xe(".morphTargetInfluences["+e[o].name+"]",a,l).scale(1/n))}return new this(t,-1,r)}static findByName(t,e){let n=t;if(!Array.isArray(t)){let i=t;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===e)return n[i];return null}static CreateClipsFromMorphTargetSequences(t,e,n){let i={},s=/^([\w-]*?)([\d]+)$/;for(let o=0,a=t.length;o<a;o++){let l=t[o],h=l.name.match(s);if(h&&h.length>1){let u=h[1],f=i[u];f||(i[u]=f=[]),f.push(l)}}let r=[];for(let o in i)r.push(this.CreateFromMorphTargetSequence(o,i[o],e,n));return r}static parseAnimation(t,e){if(console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"),!t)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let n=function(u,f,d,p,y){if(d.length!==0){let g=[],M=[];Mc(d,g,M,p),g.length!==0&&y.push(new u(f,g,M))}},i=[],s=t.name||"default",r=t.fps||30,o=t.blendMode,a=t.length||-1,l=t.hierarchy||[];for(let u=0;u<l.length;u++){let f=l[u].keys;if(!(!f||f.length===0))if(f[0].morphTargets){let d={},p;for(p=0;p<f.length;p++)if(f[p].morphTargets)for(let y=0;y<f[p].morphTargets.length;y++)d[f[p].morphTargets[y]]=-1;for(let y in d){let g=[],M=[];for(let A=0;A!==f[p].morphTargets.length;++A){let R=f[p];g.push(R.time),M.push(R.morphTarget===y?1:0)}i.push(new Xe(".morphTargetInfluence["+y+"]",g,M))}a=d.length*r}else{let d=".bones["+e[u].name+"]";n(Ye,d+".position",f,"pos",i),n(qe,d+".quaternion",f,"rot",i),n(Ye,d+".scale",f,"scl",i)}}return i.length===0?null:new this(s,a,i,o)}resetDuration(){let t=this.tracks,e=0;for(let n=0,i=t.length;n!==i;++n){let s=this.tracks[n];e=Math.max(e,s.times[s.times.length-1])}return this.duration=e,this}trim(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].trim(0,this.duration);return this}validate(){let t=!0;for(let e=0;e<this.tracks.length;e++)t=t&&this.tracks[e].validate();return t}optimize(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].optimize();return this}clone(){let t=[];for(let n=0;n<this.tracks.length;n++)t.push(this.tracks[n].clone());let e=new this.constructor(this.name,this.duration,t,this.blendMode);return e.userData=JSON.parse(JSON.stringify(this.userData)),e}toJSON(){return this.constructor.toJSON(this)}};function ou(c){switch(c.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Xe;case"vector":case"vector2":case"vector3":case"vector4":return Ye;case"color":return ws;case"quaternion":return qe;case"bool":case"boolean":return un;case"string":return fn}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+c)}function au(c){if(c.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let t=ou(c.type);if(c.times===void 0){let e=[],n=[];Mc(c.keys,e,n,"value"),c.times=e,c.values=n}return t.parse!==void 0?t.parse(c):new t(c.name,c.times,c.values,c.interpolation)}var Ge={enabled:!1,files:{},add:function(c,t){this.enabled!==!1&&(this.files[c]=t)},get:function(c){if(this.enabled!==!1)return this.files[c]},remove:function(c){delete this.files[c]},clear:function(){this.files={}}},Lr=class{constructor(t,e,n){let i=this,s=!1,r=0,o=0,a,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.abortController=new AbortController,this.itemStart=function(h){o++,s===!1&&i.onStart!==void 0&&i.onStart(h,r,o),s=!0},this.itemEnd=function(h){r++,i.onProgress!==void 0&&i.onProgress(h,r,o),r===o&&(s=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return a?a(h):h},this.setURLModifier=function(h){return a=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=l.length;u<f;u+=2){let d=l[u],p=l[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},bc=new Lr,Ze=class{constructor(t){this.manager=t!==void 0?t:bc,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,s){n.load(t,i,e,s)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};Ze.DEFAULT_MATERIAL_NAME="__DEFAULT";var on={},Ko=class extends Error{constructor(t,e){super(t),this.response=e}},Ni=class extends Ze{constructor(t){super(t),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(t,e,n,i){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let s=Ge.get(`file:${t}`);if(s!==void 0)return this.manager.itemStart(t),setTimeout(()=>{e&&e(s),this.manager.itemEnd(t)},0),s;if(on[t]!==void 0){on[t].push({onLoad:e,onProgress:n,onError:i});return}on[t]=[],on[t].push({onLoad:e,onProgress:n,onError:i});let r=new Request(t,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,a=this.responseType;fetch(r).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;let h=on[t],u=l.body.getReader(),f=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),d=f?parseInt(f):0,p=d!==0,y=0,g=new ReadableStream({start(M){A();function A(){u.read().then(({done:R,value:T})=>{if(R)M.close();else{y+=T.byteLength;let C=new ProgressEvent("progress",{lengthComputable:p,loaded:y,total:d});for(let S=0,L=h.length;S<L;S++){let D=h[S];D.onProgress&&D.onProgress(C)}M.enqueue(T),A()}},R=>{M.error(R)})}}});return new Response(g)}else throw new Ko(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(a){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return l.json();default:if(o==="")return l.text();{let u=/charset="?([^;"\s]*)"?/i.exec(o),f=u&&u[1]?u[1].toLowerCase():void 0,d=new TextDecoder(f);return l.arrayBuffer().then(p=>d.decode(p))}}}).then(l=>{Ge.add(`file:${t}`,l);let h=on[t];delete on[t];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onLoad&&d.onLoad(l)}}).catch(l=>{let h=on[t];if(h===void 0)throw this.manager.itemError(t),l;delete on[t];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onError&&d.onError(l)}this.manager.itemError(t)}).finally(()=>{this.manager.itemEnd(t)}),this.manager.itemStart(t)}setResponseType(t){return this.responseType=t,this}setMimeType(t){return this.mimeType=t,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var vi=new WeakMap,Dr=class extends Ze{constructor(t){super(t)}load(t,e,n,i){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let s=this,r=Ge.get(`image:${t}`);if(r!==void 0){if(r.complete===!0)s.manager.itemStart(t),setTimeout(function(){e&&e(r),s.manager.itemEnd(t)},0);else{let u=vi.get(r);u===void 0&&(u=[],vi.set(r,u)),u.push({onLoad:e,onError:i})}return r}let o=pr("img");function a(){h(),e&&e(this);let u=vi.get(this)||[];for(let f=0;f<u.length;f++){let d=u[f];d.onLoad&&d.onLoad(this)}vi.delete(this),s.manager.itemEnd(t)}function l(u){h(),i&&i(u),Ge.remove(`image:${t}`);let f=vi.get(this)||[];for(let d=0;d<f.length;d++){let p=f[d];p.onError&&p.onError(u)}vi.delete(this),s.manager.itemError(t),s.manager.itemEnd(t)}function h(){o.removeEventListener("load",a,!1),o.removeEventListener("error",l,!1)}return o.addEventListener("load",a,!1),o.addEventListener("error",l,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Ge.add(`image:${t}`,o),s.manager.itemStart(t),o.src=t,o}};var ni=class extends Ze{constructor(t){super(t)}load(t,e,n,i){let s=new we,r=new Dr(this.manager);return r.setCrossOrigin(this.crossOrigin),r.setPath(this.path),r.load(t,function(o){s.image=o,s.needsUpdate=!0,e!==void 0&&e(s)},n,i),s}},Ui=class extends It{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new lt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}};var No=new at,oc=new I,ac=new I,Ts=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new st(512,512),this.mapType=fa,this.map=null,this.mapPass=null,this.matrix=new at,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new vr,this._frameExtents=new st(1,1),this._viewportCount=1,this._viewports=[new te(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;oc.setFromMatrixPosition(t.matrixWorld),e.position.copy(oc),ac.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(ac),e.updateMatrixWorld(),No.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(No,e.coordinateSystem,e.reversedDepth),e.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(No)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Jo=class extends Ts{constructor(){super(new Jn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(t){let e=this.camera,n=Ti*2*t.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,s=t.distance||e.far;(n!==e.fov||i!==e.aspect||s!==e.far)&&(e.fov=n,e.aspect=i,e.far=s,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this}},As=class extends Ui{constructor(t,e,n=0,i=Math.PI/3,s=0,r=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(It.DEFAULT_UP),this.updateMatrix(),this.target=new It,this.distance=n,this.angle=i,this.penumbra=s,this.decay=r,this.map=null,this.shadow=new Jo}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}},lc=new at,Qi=new I,Uo=new I,$o=class extends Ts{constructor(){super(new Jn(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new st(4,2),this._viewportCount=6,this._viewports=[new te(2,1,1,1),new te(0,1,1,1),new te(3,1,1,1),new te(1,1,1,1),new te(3,0,1,1),new te(1,0,1,1)],this._cubeDirections=[new I(1,0,0),new I(-1,0,0),new I(0,0,1),new I(0,0,-1),new I(0,1,0),new I(0,-1,0)],this._cubeUps=[new I(0,1,0),new I(0,1,0),new I(0,1,0),new I(0,1,0),new I(0,0,1),new I(0,0,-1)]}updateMatrices(t,e=0){let n=this.camera,i=this.matrix,s=t.distance||n.far;s!==n.far&&(n.far=s,n.updateProjectionMatrix()),Qi.setFromMatrixPosition(t.matrixWorld),n.position.copy(Qi),Uo.copy(n.position),Uo.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(Uo),n.updateMatrixWorld(),i.makeTranslation(-Qi.x,-Qi.y,-Qi.z),lc.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(lc,n.coordinateSystem,n.reversedDepth)}},Es=class extends Ui{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new $o}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}},Fi=class extends ls{constructor(t=-1,e=1,n=1,i=-1,s=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=s,this.far=r,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,s,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,s=n-t,r=n+t,o=i+e,a=i-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,r=s+l*this.view.width,o-=h*this.view.offsetY,a=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,r,o,a,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},jo=class extends Ts{constructor(){super(new Fi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Rs=class extends Ui{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(It.DEFAULT_UP),this.updateMatrix(),this.target=new It,this.shadow=new jo}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var dn=class{static extractUrlBase(t){let e=t.lastIndexOf("/");return e===-1?"./":t.slice(0,e+1)}static resolveURL(t,e){return typeof t!="string"||t===""?"":(/^https?:\/\//i.test(e)&&/^\//.test(t)&&(e=e.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(t)||/^data:.*,.*$/i.test(t)||/^blob:.*$/i.test(t)?t:e+t)}};var Fo=new WeakMap,Cs=class extends Ze{constructor(t){super(t),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(t){return this.options=t,this}load(t,e,n,i){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let s=this,r=Ge.get(`image-bitmap:${t}`);if(r!==void 0){if(s.manager.itemStart(t),r.then){r.then(l=>{if(Fo.has(r)===!0)i&&i(Fo.get(r)),s.manager.itemError(t),s.manager.itemEnd(t);else return e&&e(l),s.manager.itemEnd(t),l});return}return setTimeout(function(){e&&e(r),s.manager.itemEnd(t)},0),r}let o={};o.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",o.headers=this.requestHeader,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let a=fetch(t,o).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign(s.options,{colorSpaceConversion:"none"}))}).then(function(l){return Ge.add(`image-bitmap:${t}`,l),e&&e(l),s.manager.itemEnd(t),l}).catch(function(l){i&&i(l),Fo.set(a,l),Ge.remove(`image-bitmap:${t}`),s.manager.itemError(t),s.manager.itemEnd(t)});Ge.add(`image-bitmap:${t}`,a),s.manager.itemStart(t)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Nr=class{constructor(t,e,n){this.binding=t,this.valueSize=n;let i,s,r;switch(e){case"quaternion":i=this._slerp,s=this._slerpAdditive,r=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":i=this._select,s=this._select,r=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:i=this._lerp,s=this._lerpAdditive,r=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=i,this._mixBufferRegionAdditive=s,this._setIdentity=r,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(t,e){let n=this.buffer,i=this.valueSize,s=t*i+i,r=this.cumulativeWeight;if(r===0){for(let o=0;o!==i;++o)n[s+o]=n[o];r=e}else{r+=e;let o=e/r;this._mixBufferRegion(n,s,0,o,i)}this.cumulativeWeight=r}accumulateAdditive(t){let e=this.buffer,n=this.valueSize,i=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(e,i,0,t,n),this.cumulativeWeightAdditive+=t}apply(t){let e=this.valueSize,n=this.buffer,i=t*e+e,s=this.cumulativeWeight,r=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,s<1){let a=e*this._origIndex;this._mixBufferRegion(n,i,a,1-s,e)}r>0&&this._mixBufferRegionAdditive(n,i,this._addIndex*e,1,e);for(let a=e,l=e+e;a!==l;++a)if(n[a]!==n[a+e]){o.setValue(n,i);break}}saveOriginalState(){let t=this.binding,e=this.buffer,n=this.valueSize,i=n*this._origIndex;t.getValue(e,i);for(let s=n,r=i;s!==r;++s)e[s]=e[i+s%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let t=this.valueSize*3;this.binding.setValue(this.buffer,t)}_setAdditiveIdentityNumeric(){let t=this._addIndex*this.valueSize,e=t+this.valueSize;for(let n=t;n<e;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let t=this._origIndex*this.valueSize,e=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[e+n]=this.buffer[t+n]}_select(t,e,n,i,s){if(i>=.5)for(let r=0;r!==s;++r)t[e+r]=t[n+r]}_slerp(t,e,n,i){Bt.slerpFlat(t,e,t,e,t,n,i)}_slerpAdditive(t,e,n,i,s){let r=this._workIndex*s;Bt.multiplyQuaternionsFlat(t,r,t,e,t,n),Bt.slerpFlat(t,e,t,e,t,r,i)}_lerp(t,e,n,i,s){let r=1-i;for(let o=0;o!==s;++o){let a=e+o;t[a]=t[a]*r+t[n+o]*i}}_lerpAdditive(t,e,n,i,s){for(let r=0;r!==s;++r){let o=e+r;t[o]=t[o]+t[n+r]*i}}},va="\\[\\]\\.:\\/",lu=new RegExp("["+va+"]","g"),Ma="[^"+va+"]",cu="[^"+va.replace("\\.","")+"]",hu=/((?:WC+[\/:])*)/.source.replace("WC",Ma),uu=/(WCOD+)?/.source.replace("WCOD",cu),fu=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Ma),du=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Ma),pu=new RegExp("^"+hu+uu+fu+du+"$"),mu=["material","materials","bones","map"],Qo=class{constructor(t,e,n){let i=n||wt.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},wt=class c{constructor(t,e,n){this.path=e,this.parsedPath=n||c.parseTrackName(e),this.node=c.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new c.Composite(t,e,n):new c(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(lu,"")}static parseTrackName(t){let e=pu.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);mu.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(s){for(let r=0;r<s.length;r++){let o=s[r];if(o.name===e||o.uuid===e)return o;let a=n(o.children);if(a)return a}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,s=e.propertyIndex;if(t||(t=c.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===l){l=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let r=t[i];if(r===void 0){let l=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+i+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let a=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[s]!==void 0&&(s=t.morphTargetDictionary[s])}a=this.BindingType.ArrayElement,this.resolvedProperty=r,this.propertyIndex=s}else r.fromArray!==void 0&&r.toArray!==void 0?(a=this.BindingType.HasFromToArray,this.resolvedProperty=r):Array.isArray(r)?(a=this.BindingType.EntireArray,this.resolvedProperty=r):this.propertyName=i;this.getValue=this.GetterByBindingType[a],this.setValue=this.SetterByBindingTypeAndVersioning[a][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};wt.Composite=Qo;wt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};wt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};wt.prototype.GetterByBindingType=[wt.prototype._getValue_direct,wt.prototype._getValue_array,wt.prototype._getValue_arrayElement,wt.prototype._getValue_toArray];wt.prototype.SetterByBindingTypeAndVersioning=[[wt.prototype._setValue_direct,wt.prototype._setValue_direct_setNeedsUpdate,wt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[wt.prototype._setValue_array,wt.prototype._setValue_array_setNeedsUpdate,wt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[wt.prototype._setValue_arrayElement,wt.prototype._setValue_arrayElement_setNeedsUpdate,wt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[wt.prototype._setValue_fromArray,wt.prototype._setValue_fromArray_setNeedsUpdate,wt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Ur=class{constructor(t,e,n=null,i=e.blendMode){this._mixer=t,this._clip=e,this._localRoot=n,this.blendMode=i;let s=e.tracks,r=s.length,o=new Array(r),a={endingStart:Xn,endingEnd:Xn};for(let l=0;l!==r;++l){let h=s[l].createInterpolant(null);o[l]=h,h.settings=a}this._interpolantSettings=a,this._interpolants=o,this._propertyBindings=new Array(r),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._weightInterpolant=null,this.loop=Br,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(t){return this._startTime=t,this}setLoop(t,e){return this.loop=t,this.repetitions=e,this}setEffectiveWeight(t){return this.weight=t,this._effectiveWeight=this.enabled?t:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(t){return this._scheduleFading(t,0,1)}fadeOut(t){return this._scheduleFading(t,1,0)}crossFadeFrom(t,e,n=!1){if(t.fadeOut(e),this.fadeIn(e),n===!0){let i=this._clip.duration,s=t._clip.duration,r=s/i,o=i/s;t.warp(1,r,e),this.warp(o,1,e)}return this}crossFadeTo(t,e,n=!1){return t.crossFadeFrom(this,e,n)}stopFading(){let t=this._weightInterpolant;return t!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this}setEffectiveTimeScale(t){return this.timeScale=t,this._effectiveTimeScale=this.paused?0:t,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(t){return this.timeScale=this._clip.duration/t,this.stopWarping()}syncWith(t){return this.time=t.time,this.timeScale=t.timeScale,this.stopWarping()}halt(t){return this.warp(this._effectiveTimeScale,0,t)}warp(t,e,n){let i=this._mixer,s=i.time,r=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=i._lendControlInterpolant(),this._timeScaleInterpolant=o);let a=o.parameterPositions,l=o.sampleValues;return a[0]=s,a[1]=s+n,l[0]=t/r,l[1]=e/r,this}stopWarping(){let t=this._timeScaleInterpolant;return t!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(t,e,n,i){if(!this.enabled){this._updateWeight(t);return}let s=this._startTime;if(s!==null){let a=(t-s)*n;a<0||n===0?e=0:(this._startTime=null,e=n*a)}e*=this._updateTimeScale(t);let r=this._updateTime(e),o=this._updateWeight(t);if(o>0){let a=this._interpolants,l=this._propertyBindings;switch(this.blendMode){case dc:for(let h=0,u=a.length;h!==u;++h)a[h].evaluate(r),l[h].accumulateAdditive(o);break;case kr:default:for(let h=0,u=a.length;h!==u;++h)a[h].evaluate(r),l[h].accumulate(i,o)}}}_updateWeight(t){let e=0;if(this.enabled){e=this.weight;let n=this._weightInterpolant;if(n!==null){let i=n.evaluate(t)[0];e*=i,t>n.parameterPositions[1]&&(this.stopFading(),i===0&&(this.enabled=!1))}}return this._effectiveWeight=e,e}_updateTimeScale(t){let e=0;if(!this.paused){e=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let i=n.evaluate(t)[0];e*=i,t>n.parameterPositions[1]&&(this.stopWarping(),e===0?this.paused=!0:this.timeScale=e)}}return this._effectiveTimeScale=e,e}_updateTime(t){let e=this._clip.duration,n=this.loop,i=this.time+t,s=this._loopCount,r=n===fc;if(t===0)return s===-1?i:r&&(s&1)===1?e-i:i;if(n===zr){s===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));t:{if(i>=e)i=e;else if(i<0)i=0;else{this.time=i;break t}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:t<0?-1:1})}}else{if(s===-1&&(t>=0?(s=0,this._setEndings(!0,this.repetitions===0,r)):this._setEndings(this.repetitions===0,!0,r)),i>=e||i<0){let o=Math.floor(i/e);i-=e*o,s+=Math.abs(o);let a=this.repetitions-s;if(a<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,i=t>0?e:0,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:t>0?1:-1});else{if(a===1){let l=t<0;this._setEndings(l,!l,r)}else this._setEndings(!1,!1,r);this._loopCount=s,this.time=i,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this.time=i;if(r&&(s&1)===1)return e-i}return i}_setEndings(t,e,n){let i=this._interpolantSettings;n?(i.endingStart=qn,i.endingEnd=qn):(t?i.endingStart=this.zeroSlopeAtStart?qn:Xn:i.endingStart=as,e?i.endingEnd=this.zeroSlopeAtEnd?qn:Xn:i.endingEnd=as)}_scheduleFading(t,e,n){let i=this._mixer,s=i.time,r=this._weightInterpolant;r===null&&(r=i._lendControlInterpolant(),this._weightInterpolant=r);let o=r.parameterPositions,a=r.sampleValues;return o[0]=s,a[0]=e,o[1]=s+t,a[1]=n,this}},gu=new Float32Array(1),Is=class extends En{constructor(t){super(),this._root=t,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1}_bindAction(t,e){let n=t._localRoot||this._root,i=t._clip.tracks,s=i.length,r=t._propertyBindings,o=t._interpolants,a=n.uuid,l=this._bindingsByRootAndName,h=l[a];h===void 0&&(h={},l[a]=h);for(let u=0;u!==s;++u){let f=i[u],d=f.name,p=h[d];if(p!==void 0)++p.referenceCount,r[u]=p;else{if(p=r[u],p!==void 0){p._cacheIndex===null&&(++p.referenceCount,this._addInactiveBinding(p,a,d));continue}let y=e&&e._propertyBindings[u].binding.parsedPath;p=new Nr(wt.create(n,d,y),f.ValueTypeName,f.getValueSize()),++p.referenceCount,this._addInactiveBinding(p,a,d),r[u]=p}o[u].resultBuffer=p.buffer}}_activateAction(t){if(!this._isActiveAction(t)){if(t._cacheIndex===null){let n=(t._localRoot||this._root).uuid,i=t._clip.uuid,s=this._actionsByClip[i];this._bindAction(t,s&&s.knownActions[0]),this._addInactiveAction(t,i,n)}let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let s=e[n];s.useCount++===0&&(this._lendBinding(s),s.saveOriginalState())}this._lendAction(t)}}_deactivateAction(t){if(this._isActiveAction(t)){let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let s=e[n];--s.useCount===0&&(s.restoreOriginalState(),this._takeBackBinding(s))}this._takeBackAction(t)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;let t=this;this.stats={actions:{get total(){return t._actions.length},get inUse(){return t._nActiveActions}},bindings:{get total(){return t._bindings.length},get inUse(){return t._nActiveBindings}},controlInterpolants:{get total(){return t._controlInterpolants.length},get inUse(){return t._nActiveControlInterpolants}}}}_isActiveAction(t){let e=t._cacheIndex;return e!==null&&e<this._nActiveActions}_addInactiveAction(t,e,n){let i=this._actions,s=this._actionsByClip,r=s[e];if(r===void 0)r={knownActions:[t],actionByRoot:{}},t._byClipCacheIndex=0,s[e]=r;else{let o=r.knownActions;t._byClipCacheIndex=o.length,o.push(t)}t._cacheIndex=i.length,i.push(t),r.actionByRoot[n]=t}_removeInactiveAction(t){let e=this._actions,n=e[e.length-1],i=t._cacheIndex;n._cacheIndex=i,e[i]=n,e.pop(),t._cacheIndex=null;let s=t._clip.uuid,r=this._actionsByClip,o=r[s],a=o.knownActions,l=a[a.length-1],h=t._byClipCacheIndex;l._byClipCacheIndex=h,a[h]=l,a.pop(),t._byClipCacheIndex=null;let u=o.actionByRoot,f=(t._localRoot||this._root).uuid;delete u[f],a.length===0&&delete r[s],this._removeInactiveBindingsForAction(t)}_removeInactiveBindingsForAction(t){let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let s=e[n];--s.referenceCount===0&&this._removeInactiveBinding(s)}}_lendAction(t){let e=this._actions,n=t._cacheIndex,i=this._nActiveActions++,s=e[i];t._cacheIndex=i,e[i]=t,s._cacheIndex=n,e[n]=s}_takeBackAction(t){let e=this._actions,n=t._cacheIndex,i=--this._nActiveActions,s=e[i];t._cacheIndex=i,e[i]=t,s._cacheIndex=n,e[n]=s}_addInactiveBinding(t,e,n){let i=this._bindingsByRootAndName,s=this._bindings,r=i[e];r===void 0&&(r={},i[e]=r),r[n]=t,t._cacheIndex=s.length,s.push(t)}_removeInactiveBinding(t){let e=this._bindings,n=t.binding,i=n.rootNode.uuid,s=n.path,r=this._bindingsByRootAndName,o=r[i],a=e[e.length-1],l=t._cacheIndex;a._cacheIndex=l,e[l]=a,e.pop(),delete o[s],Object.keys(o).length===0&&delete r[i]}_lendBinding(t){let e=this._bindings,n=t._cacheIndex,i=this._nActiveBindings++,s=e[i];t._cacheIndex=i,e[i]=t,s._cacheIndex=n,e[n]=s}_takeBackBinding(t){let e=this._bindings,n=t._cacheIndex,i=--this._nActiveBindings,s=e[i];t._cacheIndex=i,e[i]=t,s._cacheIndex=n,e[n]=s}_lendControlInterpolant(){let t=this._controlInterpolants,e=this._nActiveControlInterpolants++,n=t[e];return n===void 0&&(n=new Ss(new Float32Array(2),new Float32Array(2),1,gu),n.__cacheIndex=e,t[e]=n),n}_takeBackControlInterpolant(t){let e=this._controlInterpolants,n=t.__cacheIndex,i=--this._nActiveControlInterpolants,s=e[i];t.__cacheIndex=i,e[i]=t,s.__cacheIndex=n,e[n]=s}clipAction(t,e,n){let i=e||this._root,s=i.uuid,r=typeof t=="string"?ei.findByName(i,t):t,o=r!==null?r.uuid:t,a=this._actionsByClip[o],l=null;if(n===void 0&&(r!==null?n=r.blendMode:n=kr),a!==void 0){let u=a.actionByRoot[s];if(u!==void 0&&u.blendMode===n)return u;l=a.knownActions[0],r===null&&(r=l._clip)}if(r===null)return null;let h=new Ur(this,r,e,n);return this._bindAction(h,l),this._addInactiveAction(h,o,s),h}existingAction(t,e){let n=e||this._root,i=n.uuid,s=typeof t=="string"?ei.findByName(n,t):t,r=s?s.uuid:t,o=this._actionsByClip[r];return o!==void 0&&o.actionByRoot[i]||null}stopAllAction(){let t=this._actions,e=this._nActiveActions;for(let n=e-1;n>=0;--n)t[n].stop();return this}update(t){t*=this.timeScale;let e=this._actions,n=this._nActiveActions,i=this.time+=t,s=Math.sign(t),r=this._accuIndex^=1;for(let l=0;l!==n;++l)e[l]._update(i,t,s,r);let o=this._bindings,a=this._nActiveBindings;for(let l=0;l!==a;++l)o[l].apply(r);return this}setTime(t){this.time=0;for(let e=0;e<this._actions.length;e++)this._actions[e].time=0;return this.update(t)}getRoot(){return this._root}uncacheClip(t){let e=this._actions,n=t.uuid,i=this._actionsByClip,s=i[n];if(s!==void 0){let r=s.knownActions;for(let o=0,a=r.length;o!==a;++o){let l=r[o];this._deactivateAction(l);let h=l._cacheIndex,u=e[e.length-1];l._cacheIndex=null,l._byClipCacheIndex=null,u._cacheIndex=h,e[h]=u,e.pop(),this._removeInactiveBindingsForAction(l)}delete i[n]}}uncacheRoot(t){let e=t.uuid,n=this._actionsByClip;for(let r in n){let o=n[r].actionByRoot,a=o[e];a!==void 0&&(this._deactivateAction(a),this._removeInactiveAction(a))}let i=this._bindingsByRootAndName,s=i[e];if(s!==void 0)for(let r in s){let o=s[r];o.restoreOriginalState(),this._removeInactiveBinding(o)}}uncacheAction(t,e){let n=this.existingAction(t,e);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");var xu=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,_u=`#ifdef USE_ALPHAHASH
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
#endif`,yu=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,vu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Mu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,bu=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Su=`#ifdef USE_AOMAP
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
#endif`,wu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Tu=`#ifdef USE_BATCHING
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
#endif`,Au=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Eu=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Ru=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Cu=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Iu=`#ifdef USE_IRIDESCENCE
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
#endif`,Pu=`#ifdef USE_BUMPMAP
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
#endif`,Lu=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Du=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Nu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Uu=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Fu=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Ou=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,zu=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Bu=`#if defined( USE_COLOR_ALPHA )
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
#endif`,ku=`#define PI 3.141592653589793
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
} // validated`,Vu=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Hu=`vec3 transformedNormal = objectNormal;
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
#endif`,Gu=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Wu=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Xu=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,qu=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Yu="gl_FragColor = linearToOutputTexel( gl_FragColor );",Zu=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Ku=`#ifdef USE_ENVMAP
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
#endif`,Ju=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,$u=`#ifdef USE_ENVMAP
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
#endif`,ju=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Qu=`#ifdef USE_ENVMAP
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
#endif`,tf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,ef=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,nf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,sf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,rf=`#ifdef USE_GRADIENTMAP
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
}`,of=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,af=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,cf=`uniform bool receiveShadow;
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
#endif`,hf=`#ifdef USE_ENVMAP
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
#endif`,uf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,ff=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,df=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,pf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,mf=`PhysicalMaterial material;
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
#endif`,gf=`struct PhysicalMaterial {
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
}`,xf=`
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
#endif`,_f=`#if defined( RE_IndirectDiffuse )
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
#endif`,yf=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,vf=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Mf=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,bf=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Sf=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,wf=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Tf=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Af=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Ef=`#if defined( USE_POINTS_UV )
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
#endif`,Rf=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Cf=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,If=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Pf=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Lf=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Df=`#ifdef USE_MORPHTARGETS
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
#endif`,Nf=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Uf=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Ff=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Of=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,zf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Bf=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,kf=`#ifdef USE_NORMALMAP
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
#endif`,Vf=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Hf=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Gf=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Wf=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Xf=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,qf=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Yf=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Zf=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Kf=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Jf=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,$f=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,jf=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Qf=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,td=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,ed=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,nd=`float getShadowMask() {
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
}`,id=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,sd=`#ifdef USE_SKINNING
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
#endif`,rd=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,od=`#ifdef USE_SKINNING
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
#endif`,ad=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,ld=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,cd=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,hd=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,ud=`#ifdef USE_TRANSMISSION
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
#endif`,fd=`#ifdef USE_TRANSMISSION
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
#endif`,dd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,pd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,md=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,gd=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,xd=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,_d=`uniform sampler2D t2D;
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
}`,yd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,vd=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Md=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,bd=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Sd=`#include <common>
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
}`,wd=`#if DEPTH_PACKING == 3200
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
}`,Td=`#define DISTANCE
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
}`,Ad=`#define DISTANCE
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
}`,Ed=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Rd=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Cd=`uniform float scale;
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
}`,Id=`uniform vec3 diffuse;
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
}`,Pd=`#include <common>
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
}`,Ld=`uniform vec3 diffuse;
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
}`,Dd=`#define LAMBERT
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
}`,Nd=`#define LAMBERT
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
}`,Ud=`#define MATCAP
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
}`,Fd=`#define MATCAP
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
}`,Od=`#define NORMAL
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
}`,zd=`#define NORMAL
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
}`,Bd=`#define PHONG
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
}`,kd=`#define PHONG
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
}`,Vd=`#define STANDARD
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
}`,Hd=`#define STANDARD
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
}`,Gd=`#define TOON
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
}`,Wd=`#define TOON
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
}`,Xd=`uniform float size;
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
}`,qd=`uniform vec3 diffuse;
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
}`,Yd=`#include <common>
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
}`,Zd=`uniform vec3 color;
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
}`,Kd=`uniform float rotation;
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
}`,Jd=`uniform vec3 diffuse;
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
}`,yt={alphahash_fragment:xu,alphahash_pars_fragment:_u,alphamap_fragment:yu,alphamap_pars_fragment:vu,alphatest_fragment:Mu,alphatest_pars_fragment:bu,aomap_fragment:Su,aomap_pars_fragment:wu,batching_pars_vertex:Tu,batching_vertex:Au,begin_vertex:Eu,beginnormal_vertex:Ru,bsdfs:Cu,iridescence_fragment:Iu,bumpmap_pars_fragment:Pu,clipping_planes_fragment:Lu,clipping_planes_pars_fragment:Du,clipping_planes_pars_vertex:Nu,clipping_planes_vertex:Uu,color_fragment:Fu,color_pars_fragment:Ou,color_pars_vertex:zu,color_vertex:Bu,common:ku,cube_uv_reflection_fragment:Vu,defaultnormal_vertex:Hu,displacementmap_pars_vertex:Gu,displacementmap_vertex:Wu,emissivemap_fragment:Xu,emissivemap_pars_fragment:qu,colorspace_fragment:Yu,colorspace_pars_fragment:Zu,envmap_fragment:Ku,envmap_common_pars_fragment:Ju,envmap_pars_fragment:$u,envmap_pars_vertex:ju,envmap_physical_pars_fragment:hf,envmap_vertex:Qu,fog_vertex:tf,fog_pars_vertex:ef,fog_fragment:nf,fog_pars_fragment:sf,gradientmap_pars_fragment:rf,lightmap_pars_fragment:of,lights_lambert_fragment:af,lights_lambert_pars_fragment:lf,lights_pars_begin:cf,lights_toon_fragment:uf,lights_toon_pars_fragment:ff,lights_phong_fragment:df,lights_phong_pars_fragment:pf,lights_physical_fragment:mf,lights_physical_pars_fragment:gf,lights_fragment_begin:xf,lights_fragment_maps:_f,lights_fragment_end:yf,logdepthbuf_fragment:vf,logdepthbuf_pars_fragment:Mf,logdepthbuf_pars_vertex:bf,logdepthbuf_vertex:Sf,map_fragment:wf,map_pars_fragment:Tf,map_particle_fragment:Af,map_particle_pars_fragment:Ef,metalnessmap_fragment:Rf,metalnessmap_pars_fragment:Cf,morphinstance_vertex:If,morphcolor_vertex:Pf,morphnormal_vertex:Lf,morphtarget_pars_vertex:Df,morphtarget_vertex:Nf,normal_fragment_begin:Uf,normal_fragment_maps:Ff,normal_pars_fragment:Of,normal_pars_vertex:zf,normal_vertex:Bf,normalmap_pars_fragment:kf,clearcoat_normal_fragment_begin:Vf,clearcoat_normal_fragment_maps:Hf,clearcoat_pars_fragment:Gf,iridescence_pars_fragment:Wf,opaque_fragment:Xf,packing:qf,premultiplied_alpha_fragment:Yf,project_vertex:Zf,dithering_fragment:Kf,dithering_pars_fragment:Jf,roughnessmap_fragment:$f,roughnessmap_pars_fragment:jf,shadowmap_pars_fragment:Qf,shadowmap_pars_vertex:td,shadowmap_vertex:ed,shadowmask_pars_fragment:nd,skinbase_vertex:id,skinning_pars_vertex:sd,skinning_vertex:rd,skinnormal_vertex:od,specularmap_fragment:ad,specularmap_pars_fragment:ld,tonemapping_fragment:cd,tonemapping_pars_fragment:hd,transmission_fragment:ud,transmission_pars_fragment:fd,uv_pars_fragment:dd,uv_pars_vertex:pd,uv_vertex:md,worldpos_vertex:gd,background_vert:xd,background_frag:_d,backgroundCube_vert:yd,backgroundCube_frag:vd,cube_vert:Md,cube_frag:bd,depth_vert:Sd,depth_frag:wd,distanceRGBA_vert:Td,distanceRGBA_frag:Ad,equirect_vert:Ed,equirect_frag:Rd,linedashed_vert:Cd,linedashed_frag:Id,meshbasic_vert:Pd,meshbasic_frag:Ld,meshlambert_vert:Dd,meshlambert_frag:Nd,meshmatcap_vert:Ud,meshmatcap_frag:Fd,meshnormal_vert:Od,meshnormal_frag:zd,meshphong_vert:Bd,meshphong_frag:kd,meshphysical_vert:Vd,meshphysical_frag:Hd,meshtoon_vert:Gd,meshtoon_frag:Wd,points_vert:Xd,points_frag:qd,shadow_vert:Yd,shadow_frag:Zd,sprite_vert:Kd,sprite_frag:Jd},tt={common:{diffuse:{value:new lt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ft},alphaMap:{value:null},alphaMapTransform:{value:new ft},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ft}},envmap:{envMap:{value:null},envMapRotation:{value:new ft},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ft}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ft}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ft},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ft},normalScale:{value:new st(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ft},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ft}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ft}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ft}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new lt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new lt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ft},alphaTest:{value:0},uvTransform:{value:new ft}},sprite:{diffuse:{value:new lt(16777215)},opacity:{value:1},center:{value:new st(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ft},alphaMap:{value:null},alphaMapTransform:{value:new ft},alphaTest:{value:0}}},Sc={basic:{uniforms:se([tt.common,tt.specularmap,tt.envmap,tt.aomap,tt.lightmap,tt.fog]),vertexShader:yt.meshbasic_vert,fragmentShader:yt.meshbasic_frag},lambert:{uniforms:se([tt.common,tt.specularmap,tt.envmap,tt.aomap,tt.lightmap,tt.emissivemap,tt.bumpmap,tt.normalmap,tt.displacementmap,tt.fog,tt.lights,{emissive:{value:new lt(0)}}]),vertexShader:yt.meshlambert_vert,fragmentShader:yt.meshlambert_frag},phong:{uniforms:se([tt.common,tt.specularmap,tt.envmap,tt.aomap,tt.lightmap,tt.emissivemap,tt.bumpmap,tt.normalmap,tt.displacementmap,tt.fog,tt.lights,{emissive:{value:new lt(0)},specular:{value:new lt(1118481)},shininess:{value:30}}]),vertexShader:yt.meshphong_vert,fragmentShader:yt.meshphong_frag},standard:{uniforms:se([tt.common,tt.envmap,tt.aomap,tt.lightmap,tt.emissivemap,tt.bumpmap,tt.normalmap,tt.displacementmap,tt.roughnessmap,tt.metalnessmap,tt.fog,tt.lights,{emissive:{value:new lt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:yt.meshphysical_vert,fragmentShader:yt.meshphysical_frag},toon:{uniforms:se([tt.common,tt.aomap,tt.lightmap,tt.emissivemap,tt.bumpmap,tt.normalmap,tt.displacementmap,tt.gradientmap,tt.fog,tt.lights,{emissive:{value:new lt(0)}}]),vertexShader:yt.meshtoon_vert,fragmentShader:yt.meshtoon_frag},matcap:{uniforms:se([tt.common,tt.bumpmap,tt.normalmap,tt.displacementmap,tt.fog,{matcap:{value:null}}]),vertexShader:yt.meshmatcap_vert,fragmentShader:yt.meshmatcap_frag},points:{uniforms:se([tt.points,tt.fog]),vertexShader:yt.points_vert,fragmentShader:yt.points_frag},dashed:{uniforms:se([tt.common,tt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:yt.linedashed_vert,fragmentShader:yt.linedashed_frag},depth:{uniforms:se([tt.common,tt.displacementmap]),vertexShader:yt.depth_vert,fragmentShader:yt.depth_frag},normal:{uniforms:se([tt.common,tt.bumpmap,tt.normalmap,tt.displacementmap,{opacity:{value:1}}]),vertexShader:yt.meshnormal_vert,fragmentShader:yt.meshnormal_frag},sprite:{uniforms:se([tt.sprite,tt.fog]),vertexShader:yt.sprite_vert,fragmentShader:yt.sprite_frag},background:{uniforms:{uvTransform:{value:new ft},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:yt.background_vert,fragmentShader:yt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ft}},vertexShader:yt.backgroundCube_vert,fragmentShader:yt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:yt.cube_vert,fragmentShader:yt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:yt.equirect_vert,fragmentShader:yt.equirect_frag},distanceRGBA:{uniforms:se([tt.common,tt.displacementmap,{referencePosition:{value:new I},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:yt.distanceRGBA_vert,fragmentShader:yt.distanceRGBA_frag},shadow:{uniforms:se([tt.lights,tt.fog,{color:{value:new lt(0)},opacity:{value:1}}]),vertexShader:yt.shadow_vert,fragmentShader:yt.shadow_frag}};Sc.physical={uniforms:se([Sc.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ft},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ft},clearcoatNormalScale:{value:new st(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ft},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ft},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ft},sheen:{value:0},sheenColor:{value:new lt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ft},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ft},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ft},transmissionSamplerSize:{value:new st},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ft},attenuationDistance:{value:0},attenuationColor:{value:new lt(0)},specularColor:{value:new lt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ft},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ft},anisotropyVector:{value:new st},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ft}}]),vertexShader:yt.meshphysical_vert,fragmentShader:yt.meshphysical_frag};var ii=(1+Math.sqrt(5))/2,Bi=1/ii,d_=[new I(-ii,Bi,0),new I(ii,Bi,0),new I(-Bi,0,ii),new I(Bi,0,ii),new I(0,ii,-Bi),new I(0,ii,Bi),new I(-1,1,-1),new I(1,1,-1),new I(-1,1,1),new I(1,1,1)];var p_=new Float32Array(16),m_=new Float32Array(9),g_=new Float32Array(4);var x_={[ta]:ea,[na]:ra,[ia]:oa,[rs]:sa,[ea]:ta,[ra]:na,[oa]:ia,[sa]:rs};function ba(c,t){if(t===pa)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),c;if(t===zi||t===Ds){let e=c.getIndex();if(e===null){let r=[],o=c.getAttribute("position");if(o!==void 0){for(let a=0;a<o.count;a++)r.push(a);c.setIndex(r),e=c.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),c}let n=e.count-2,i=[];if(t===zi)for(let r=1;r<=n;r++)i.push(e.getX(0)),i.push(e.getX(r)),i.push(e.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(i.push(e.getX(r)),i.push(e.getX(r+1)),i.push(e.getX(r+2))):(i.push(e.getX(r+2)),i.push(e.getX(r+1)),i.push(e.getX(r)));i.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let s=c.clone();return s.setIndex(i),s.clearGroups(),s}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",t),c}var Vr=class extends Ze{constructor(t){super(t),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(e){return new Ca(e)}),this.register(function(e){return new Ia(e)}),this.register(function(e){return new Ba(e)}),this.register(function(e){return new ka(e)}),this.register(function(e){return new Va(e)}),this.register(function(e){return new La(e)}),this.register(function(e){return new Da(e)}),this.register(function(e){return new Na(e)}),this.register(function(e){return new Ua(e)}),this.register(function(e){return new Ra(e)}),this.register(function(e){return new Fa(e)}),this.register(function(e){return new Pa(e)}),this.register(function(e){return new za(e)}),this.register(function(e){return new Oa(e)}),this.register(function(e){return new Aa(e)}),this.register(function(e){return new Ha(e)}),this.register(function(e){return new Ga(e)})}load(t,e,n,i){let s=this,r;if(this.resourcePath!=="")r=this.resourcePath;else if(this.path!==""){let l=dn.extractUrlBase(t);r=dn.resolveURL(l,this.path)}else r=dn.extractUrlBase(t);this.manager.itemStart(t);let o=function(l){i?i(l):console.error(l),s.manager.itemError(t),s.manager.itemEnd(t)},a=new Ni(this.manager);a.setPath(this.path),a.setResponseType("arraybuffer"),a.setRequestHeader(this.requestHeader),a.setWithCredentials(this.withCredentials),a.load(t,function(l){try{s.parse(l,r,function(h){e(h),s.manager.itemEnd(t)},o)}catch(h){o(h)}},n,o)}setDRACOLoader(t){return this.dracoLoader=t,this}setKTX2Loader(t){return this.ktx2Loader=t,this}setMeshoptDecoder(t){return this.meshoptDecoder=t,this}register(t){return this.pluginCallbacks.indexOf(t)===-1&&this.pluginCallbacks.push(t),this}unregister(t){return this.pluginCallbacks.indexOf(t)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(t),1),this}parse(t,e,n,i){let s,r={},o={},a=new TextDecoder;if(typeof t=="string")s=JSON.parse(t);else if(t instanceof ArrayBuffer)if(a.decode(new Uint8Array(t,0,4))===Cc){try{r[_t.KHR_BINARY_GLTF]=new Wa(t)}catch(u){i&&i(u);return}s=JSON.parse(r[_t.KHR_BINARY_GLTF].content)}else s=JSON.parse(a.decode(t));else s=t;if(s.asset===void 0||s.asset.version[0]<2){i&&i(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let l=new $a(s,{path:e||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});l.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](l);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[u.name]=u,r[u.name]=!0}if(s.extensionsUsed)for(let h=0;h<s.extensionsUsed.length;++h){let u=s.extensionsUsed[h],f=s.extensionsRequired||[];switch(u){case _t.KHR_MATERIALS_UNLIT:r[u]=new Ea;break;case _t.KHR_DRACO_MESH_COMPRESSION:r[u]=new Xa(s,this.dracoLoader);break;case _t.KHR_TEXTURE_TRANSFORM:r[u]=new qa;break;case _t.KHR_MESH_QUANTIZATION:r[u]=new Ya;break;default:f.indexOf(u)>=0&&o[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}l.setExtensions(r),l.setPlugins(o),l.parse(n,i)}parseAsync(t,e){let n=this;return new Promise(function(i,s){n.parse(t,e,i,s)})}};function $d(){let c={};return{get:function(t){return c[t]},add:function(t,e){c[t]=e},remove:function(t){delete c[t]},removeAll:function(){c={}}}}var _t={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},Aa=class{constructor(t){this.parser=t,this.name=_t.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let t=this.parser,e=this.parser.json.nodes||[];for(let n=0,i=e.length;n<i;n++){let s=e[n];s.extensions&&s.extensions[this.name]&&s.extensions[this.name].light!==void 0&&t._addNodeRef(this.cache,s.extensions[this.name].light)}}_loadLight(t){let e=this.parser,n="light:"+t,i=e.cache.get(n);if(i)return i;let s=e.json,a=((s.extensions&&s.extensions[this.name]||{}).lights||[])[t],l,h=new lt(16777215);a.color!==void 0&&h.setRGB(a.color[0],a.color[1],a.color[2],me);let u=a.range!==void 0?a.range:0;switch(a.type){case"directional":l=new Rs(h),l.target.position.set(0,0,-1),l.add(l.target);break;case"point":l=new Es(h),l.distance=u;break;case"spot":l=new As(h),l.distance=u,a.spot=a.spot||{},a.spot.innerConeAngle=a.spot.innerConeAngle!==void 0?a.spot.innerConeAngle:0,a.spot.outerConeAngle=a.spot.outerConeAngle!==void 0?a.spot.outerConeAngle:Math.PI/4,l.angle=a.spot.outerConeAngle,l.penumbra=1-a.spot.innerConeAngle/a.spot.outerConeAngle,l.target.position.set(0,0,-1),l.add(l.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+a.type)}return l.position.set(0,0,0),Ke(l,a),a.intensity!==void 0&&(l.intensity=a.intensity),l.name=e.createUniqueName(a.name||"light_"+t),i=Promise.resolve(l),e.cache.add(n,i),i}getDependency(t,e){if(t==="light")return this._loadLight(e)}createNodeAttachment(t){let e=this,n=this.parser,s=n.json.nodes[t],o=(s.extensions&&s.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(a){return n._getNodeRef(e.cache,o,a)})}},Ea=class{constructor(){this.name=_t.KHR_MATERIALS_UNLIT}getMaterialType(){return At}extendParams(t,e,n){let i=[];t.color=new lt(1,1,1),t.opacity=1;let s=e.pbrMetallicRoughness;if(s){if(Array.isArray(s.baseColorFactor)){let r=s.baseColorFactor;t.color.setRGB(r[0],r[1],r[2],me),t.opacity=r[3]}s.baseColorTexture!==void 0&&i.push(n.assignTexture(t,"map",s.baseColorTexture,Nt))}return Promise.all(i)}},Ra=class{constructor(t){this.parser=t,this.name=_t.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(t,e){let i=this.parser.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=i.extensions[this.name].emissiveStrength;return s!==void 0&&(e.emissiveIntensity=s),Promise.resolve()}},Ca=class{constructor(t){this.parser=t,this.name=_t.KHR_MATERIALS_CLEARCOAT}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:ce}extendMaterialParams(t,e){let n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];if(r.clearcoatFactor!==void 0&&(e.clearcoat=r.clearcoatFactor),r.clearcoatTexture!==void 0&&s.push(n.assignTexture(e,"clearcoatMap",r.clearcoatTexture)),r.clearcoatRoughnessFactor!==void 0&&(e.clearcoatRoughness=r.clearcoatRoughnessFactor),r.clearcoatRoughnessTexture!==void 0&&s.push(n.assignTexture(e,"clearcoatRoughnessMap",r.clearcoatRoughnessTexture)),r.clearcoatNormalTexture!==void 0&&(s.push(n.assignTexture(e,"clearcoatNormalMap",r.clearcoatNormalTexture)),r.clearcoatNormalTexture.scale!==void 0)){let o=r.clearcoatNormalTexture.scale;e.clearcoatNormalScale=new st(o,o)}return Promise.all(s)}},Ia=class{constructor(t){this.parser=t,this.name=_t.KHR_MATERIALS_DISPERSION}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:ce}extendMaterialParams(t,e){let i=this.parser.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=i.extensions[this.name];return e.dispersion=s.dispersion!==void 0?s.dispersion:0,Promise.resolve()}},Pa=class{constructor(t){this.parser=t,this.name=_t.KHR_MATERIALS_IRIDESCENCE}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:ce}extendMaterialParams(t,e){let n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];return r.iridescenceFactor!==void 0&&(e.iridescence=r.iridescenceFactor),r.iridescenceTexture!==void 0&&s.push(n.assignTexture(e,"iridescenceMap",r.iridescenceTexture)),r.iridescenceIor!==void 0&&(e.iridescenceIOR=r.iridescenceIor),e.iridescenceThicknessRange===void 0&&(e.iridescenceThicknessRange=[100,400]),r.iridescenceThicknessMinimum!==void 0&&(e.iridescenceThicknessRange[0]=r.iridescenceThicknessMinimum),r.iridescenceThicknessMaximum!==void 0&&(e.iridescenceThicknessRange[1]=r.iridescenceThicknessMaximum),r.iridescenceThicknessTexture!==void 0&&s.push(n.assignTexture(e,"iridescenceThicknessMap",r.iridescenceThicknessTexture)),Promise.all(s)}},La=class{constructor(t){this.parser=t,this.name=_t.KHR_MATERIALS_SHEEN}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:ce}extendMaterialParams(t,e){let n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[];e.sheenColor=new lt(0,0,0),e.sheenRoughness=0,e.sheen=1;let r=i.extensions[this.name];if(r.sheenColorFactor!==void 0){let o=r.sheenColorFactor;e.sheenColor.setRGB(o[0],o[1],o[2],me)}return r.sheenRoughnessFactor!==void 0&&(e.sheenRoughness=r.sheenRoughnessFactor),r.sheenColorTexture!==void 0&&s.push(n.assignTexture(e,"sheenColorMap",r.sheenColorTexture,Nt)),r.sheenRoughnessTexture!==void 0&&s.push(n.assignTexture(e,"sheenRoughnessMap",r.sheenRoughnessTexture)),Promise.all(s)}},Da=class{constructor(t){this.parser=t,this.name=_t.KHR_MATERIALS_TRANSMISSION}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:ce}extendMaterialParams(t,e){let n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];return r.transmissionFactor!==void 0&&(e.transmission=r.transmissionFactor),r.transmissionTexture!==void 0&&s.push(n.assignTexture(e,"transmissionMap",r.transmissionTexture)),Promise.all(s)}},Na=class{constructor(t){this.parser=t,this.name=_t.KHR_MATERIALS_VOLUME}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:ce}extendMaterialParams(t,e){let n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];e.thickness=r.thicknessFactor!==void 0?r.thicknessFactor:0,r.thicknessTexture!==void 0&&s.push(n.assignTexture(e,"thicknessMap",r.thicknessTexture)),e.attenuationDistance=r.attenuationDistance||1/0;let o=r.attenuationColor||[1,1,1];return e.attenuationColor=new lt().setRGB(o[0],o[1],o[2],me),Promise.all(s)}},Ua=class{constructor(t){this.parser=t,this.name=_t.KHR_MATERIALS_IOR}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:ce}extendMaterialParams(t,e){let i=this.parser.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=i.extensions[this.name];return e.ior=s.ior!==void 0?s.ior:1.5,Promise.resolve()}},Fa=class{constructor(t){this.parser=t,this.name=_t.KHR_MATERIALS_SPECULAR}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:ce}extendMaterialParams(t,e){let n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];e.specularIntensity=r.specularFactor!==void 0?r.specularFactor:1,r.specularTexture!==void 0&&s.push(n.assignTexture(e,"specularIntensityMap",r.specularTexture));let o=r.specularColorFactor||[1,1,1];return e.specularColor=new lt().setRGB(o[0],o[1],o[2],me),r.specularColorTexture!==void 0&&s.push(n.assignTexture(e,"specularColorMap",r.specularColorTexture,Nt)),Promise.all(s)}},Oa=class{constructor(t){this.parser=t,this.name=_t.EXT_MATERIALS_BUMP}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:ce}extendMaterialParams(t,e){let n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];return e.bumpScale=r.bumpFactor!==void 0?r.bumpFactor:1,r.bumpTexture!==void 0&&s.push(n.assignTexture(e,"bumpMap",r.bumpTexture)),Promise.all(s)}},za=class{constructor(t){this.parser=t,this.name=_t.KHR_MATERIALS_ANISOTROPY}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:ce}extendMaterialParams(t,e){let n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];return r.anisotropyStrength!==void 0&&(e.anisotropy=r.anisotropyStrength),r.anisotropyRotation!==void 0&&(e.anisotropyRotation=r.anisotropyRotation),r.anisotropyTexture!==void 0&&s.push(n.assignTexture(e,"anisotropyMap",r.anisotropyTexture)),Promise.all(s)}},Ba=class{constructor(t){this.parser=t,this.name=_t.KHR_TEXTURE_BASISU}loadTexture(t){let e=this.parser,n=e.json,i=n.textures[t];if(!i.extensions||!i.extensions[this.name])return null;let s=i.extensions[this.name],r=e.options.ktx2Loader;if(!r){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return e.loadTextureImage(t,s.source,r)}},ka=class{constructor(t){this.parser=t,this.name=_t.EXT_TEXTURE_WEBP}loadTexture(t){let e=this.name,n=this.parser,i=n.json,s=i.textures[t];if(!s.extensions||!s.extensions[e])return null;let r=s.extensions[e],o=i.images[r.source],a=n.textureLoader;if(o.uri){let l=n.options.manager.getHandler(o.uri);l!==null&&(a=l)}return n.loadTextureImage(t,r.source,a)}},Va=class{constructor(t){this.parser=t,this.name=_t.EXT_TEXTURE_AVIF}loadTexture(t){let e=this.name,n=this.parser,i=n.json,s=i.textures[t];if(!s.extensions||!s.extensions[e])return null;let r=s.extensions[e],o=i.images[r.source],a=n.textureLoader;if(o.uri){let l=n.options.manager.getHandler(o.uri);l!==null&&(a=l)}return n.loadTextureImage(t,r.source,a)}},Ha=class{constructor(t){this.name=_t.EXT_MESHOPT_COMPRESSION,this.parser=t}loadBufferView(t){let e=this.parser.json,n=e.bufferViews[t];if(n.extensions&&n.extensions[this.name]){let i=n.extensions[this.name],s=this.parser.getDependency("buffer",i.buffer),r=this.parser.options.meshoptDecoder;if(!r||!r.supported){if(e.extensionsRequired&&e.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return s.then(function(o){let a=i.byteOffset||0,l=i.byteLength||0,h=i.count,u=i.byteStride,f=new Uint8Array(o,a,l);return r.decodeGltfBufferAsync?r.decodeGltfBufferAsync(h,u,f,i.mode,i.filter).then(function(d){return d.buffer}):r.ready.then(function(){let d=new ArrayBuffer(h*u);return r.decodeGltfBuffer(new Uint8Array(d),h,u,f,i.mode,i.filter),d})})}else return null}},Ga=class{constructor(t){this.name=_t.EXT_MESH_GPU_INSTANCING,this.parser=t}createNodeMesh(t){let e=this.parser.json,n=e.nodes[t];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let i=e.meshes[n.mesh];for(let l of i.primitives)if(l.mode!==Ee.TRIANGLES&&l.mode!==Ee.TRIANGLE_STRIP&&l.mode!==Ee.TRIANGLE_FAN&&l.mode!==void 0)return null;let r=n.extensions[this.name].attributes,o=[],a={};for(let l in r)o.push(this.parser.getDependency("accessor",r[l]).then(h=>(a[l]=h,a[l])));return o.length<1?null:(o.push(this.parser.createNodeMesh(t)),Promise.all(o).then(l=>{let h=l.pop(),u=h.isGroup?h.children:[h],f=l[0].count,d=[];for(let p of u){let y=new at,g=new I,M=new Bt,A=new I(1,1,1),R=new ge(p.geometry,p.material,f);for(let T=0;T<f;T++)a.TRANSLATION&&g.fromBufferAttribute(a.TRANSLATION,T),a.ROTATION&&M.fromBufferAttribute(a.ROTATION,T),a.SCALE&&A.fromBufferAttribute(a.SCALE,T),R.setMatrixAt(T,y.compose(g,M,A));for(let T in a)if(T==="_COLOR_0"){let C=a[T];R.instanceColor=new Rn(C.array,C.itemSize,C.normalized)}else T!=="TRANSLATION"&&T!=="ROTATION"&&T!=="SCALE"&&p.geometry.setAttribute(T,a[T]);It.prototype.copy.call(R,p),this.parser.assignFinalMaterial(R),d.push(R)}return h.isGroup?(h.clear(),h.add(...d),h):d[0]}))}},Cc="glTF",Ns=12,Tc={JSON:1313821514,BIN:5130562},Wa=class{constructor(t){this.name=_t.KHR_BINARY_GLTF,this.content=null,this.body=null;let e=new DataView(t,0,Ns),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(t.slice(0,4))),version:e.getUint32(4,!0),length:e.getUint32(8,!0)},this.header.magic!==Cc)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let i=this.header.length-Ns,s=new DataView(t,Ns),r=0;for(;r<i;){let o=s.getUint32(r,!0);r+=4;let a=s.getUint32(r,!0);if(r+=4,a===Tc.JSON){let l=new Uint8Array(t,Ns+r,o);this.content=n.decode(l)}else if(a===Tc.BIN){let l=Ns+r;this.body=t.slice(l,l+o)}r+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Xa=class{constructor(t,e){if(!e)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=_t.KHR_DRACO_MESH_COMPRESSION,this.json=t,this.dracoLoader=e,this.dracoLoader.preload()}decodePrimitive(t,e){let n=this.json,i=this.dracoLoader,s=t.extensions[this.name].bufferView,r=t.extensions[this.name].attributes,o={},a={},l={};for(let h in r){let u=Ka[h]||h.toLowerCase();o[u]=r[h]}for(let h in t.attributes){let u=Ka[h]||h.toLowerCase();if(r[h]!==void 0){let f=n.accessors[t.attributes[h]],d=ki[f.componentType];l[u]=d.name,a[u]=f.normalized===!0}}return e.getDependency("bufferView",s).then(function(h){return new Promise(function(u,f){i.decodeDracoFile(h,function(d){for(let p in d.attributes){let y=d.attributes[p],g=a[p];g!==void 0&&(y.normalized=g)}u(d)},o,l,me,f)})})}},qa=class{constructor(){this.name=_t.KHR_TEXTURE_TRANSFORM}extendTexture(t,e){return(e.texCoord===void 0||e.texCoord===t.channel)&&e.offset===void 0&&e.rotation===void 0&&e.scale===void 0||(t=t.clone(),e.texCoord!==void 0&&(t.channel=e.texCoord),e.offset!==void 0&&t.offset.fromArray(e.offset),e.rotation!==void 0&&(t.rotation=e.rotation),e.scale!==void 0&&t.repeat.fromArray(e.scale),t.needsUpdate=!0),t}},Ya=class{constructor(){this.name=_t.KHR_MESH_QUANTIZATION}},Hr=class extends hn{constructor(t,e,n,i){super(t,e,n,i)}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=t*i*3+i;for(let r=0;r!==i;r++)e[r]=n[s+r];return e}interpolate_(t,e,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,a=o*2,l=o*3,h=i-e,u=(n-e)/h,f=u*u,d=f*u,p=t*l,y=p-l,g=-2*d+3*f,M=d-f,A=1-g,R=M-f+u;for(let T=0;T!==o;T++){let C=r[y+T+o],S=r[y+T+a]*h,L=r[p+T+o],D=r[p+T]*h;s[T]=A*C+R*S+g*L+M*D}return s}},jd=new Bt,Za=class extends Hr{interpolate_(t,e,n,i){let s=super.interpolate_(t,e,n,i);return jd.fromArray(s).normalize().toArray(s),s}},Ee={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},ki={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Ac={9728:wi,9729:Oi,9984:ca,9985:ua,9986:ha,9987:Ls},Ec={33071:Wn,33648:os,10497:cn},Sa={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Ka={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Pn={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Qd={CUBICSPLINE:void 0,LINEAR:Zn,STEP:Yn},wa={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function tp(c){return c.DefaultMaterial===void 0&&(c.DefaultMaterial=new ze({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Si})),c.DefaultMaterial}function si(c,t,e){for(let n in e.extensions)c[n]===void 0&&(t.userData.gltfExtensions=t.userData.gltfExtensions||{},t.userData.gltfExtensions[n]=e.extensions[n])}function Ke(c,t){t.extras!==void 0&&(typeof t.extras=="object"?Object.assign(c.userData,t.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+t.extras))}function ep(c,t,e){let n=!1,i=!1,s=!1;for(let l=0,h=t.length;l<h;l++){let u=t[l];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(i=!0),u.COLOR_0!==void 0&&(s=!0),n&&i&&s)break}if(!n&&!i&&!s)return Promise.resolve(c);let r=[],o=[],a=[];for(let l=0,h=t.length;l<h;l++){let u=t[l];if(n){let f=u.POSITION!==void 0?e.getDependency("accessor",u.POSITION):c.attributes.position;r.push(f)}if(i){let f=u.NORMAL!==void 0?e.getDependency("accessor",u.NORMAL):c.attributes.normal;o.push(f)}if(s){let f=u.COLOR_0!==void 0?e.getDependency("accessor",u.COLOR_0):c.attributes.color;a.push(f)}}return Promise.all([Promise.all(r),Promise.all(o),Promise.all(a)]).then(function(l){let h=l[0],u=l[1],f=l[2];return n&&(c.morphAttributes.position=h),i&&(c.morphAttributes.normal=u),s&&(c.morphAttributes.color=f),c.morphTargetsRelative=!0,c})}function np(c,t){if(c.updateMorphTargets(),t.weights!==void 0)for(let e=0,n=t.weights.length;e<n;e++)c.morphTargetInfluences[e]=t.weights[e];if(t.extras&&Array.isArray(t.extras.targetNames)){let e=t.extras.targetNames;if(c.morphTargetInfluences.length===e.length){c.morphTargetDictionary={};for(let n=0,i=e.length;n<i;n++)c.morphTargetDictionary[e[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function ip(c){let t,e=c.extensions&&c.extensions[_t.KHR_DRACO_MESH_COMPRESSION];if(e?t="draco:"+e.bufferView+":"+e.indices+":"+Ta(e.attributes):t=c.indices+":"+Ta(c.attributes)+":"+c.mode,c.targets!==void 0)for(let n=0,i=c.targets.length;n<i;n++)t+=":"+Ta(c.targets[n]);return t}function Ta(c){let t="",e=Object.keys(c).sort();for(let n=0,i=e.length;n<i;n++)t+=e[n]+":"+c[e[n]]+";";return t}function Ja(c){switch(c){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function sp(c){return c.search(/\.jpe?g($|\?)/i)>0||c.search(/^data\:image\/jpeg/)===0?"image/jpeg":c.search(/\.webp($|\?)/i)>0||c.search(/^data\:image\/webp/)===0?"image/webp":c.search(/\.ktx2($|\?)/i)>0||c.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var rp=new at,$a=class{constructor(t={},e={}){this.json=t,this.extensions={},this.plugins={},this.options=e,this.cache=new $d,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,i=-1,s=!1,r=-1;if(typeof navigator<"u"){let o=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(o)===!0;let a=o.match(/Version\/(\d+)/);i=n&&a?parseInt(a[1],10):-1,s=o.indexOf("Firefox")>-1,r=s?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&i<17||s&&r<98?this.textureLoader=new ni(this.options.manager):this.textureLoader=new Cs(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Ni(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(t){this.extensions=t}setPlugins(t){this.plugins=t}parse(t,e){let n=this,i=this.json,s=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(r){return r._markDefs&&r._markDefs()}),Promise.all(this._invokeAll(function(r){return r.beforeRoot&&r.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(r){let o={scene:r[0][i.scene||0],scenes:r[0],animations:r[1],cameras:r[2],asset:i.asset,parser:n,userData:{}};return si(s,o,i),Ke(o,i),Promise.all(n._invokeAll(function(a){return a.afterRoot&&a.afterRoot(o)})).then(function(){for(let a of o.scenes)a.updateMatrixWorld();t(o)})}).catch(e)}_markDefs(){let t=this.json.nodes||[],e=this.json.skins||[],n=this.json.meshes||[];for(let i=0,s=e.length;i<s;i++){let r=e[i].joints;for(let o=0,a=r.length;o<a;o++)t[r[o]].isBone=!0}for(let i=0,s=t.length;i<s;i++){let r=t[i];r.mesh!==void 0&&(this._addNodeRef(this.meshCache,r.mesh),r.skin!==void 0&&(n[r.mesh].isSkinnedMesh=!0)),r.camera!==void 0&&this._addNodeRef(this.cameraCache,r.camera)}}_addNodeRef(t,e){e!==void 0&&(t.refs[e]===void 0&&(t.refs[e]=t.uses[e]=0),t.refs[e]++)}_getNodeRef(t,e,n){if(t.refs[e]<=1)return n;let i=n.clone(),s=(r,o)=>{let a=this.associations.get(r);a!=null&&this.associations.set(o,a);for(let[l,h]of r.children.entries())s(h,o.children[l])};return s(n,i),i.name+="_instance_"+t.uses[e]++,i}_invokeOne(t){let e=Object.values(this.plugins);e.push(this);for(let n=0;n<e.length;n++){let i=t(e[n]);if(i)return i}return null}_invokeAll(t){let e=Object.values(this.plugins);e.unshift(this);let n=[];for(let i=0;i<e.length;i++){let s=t(e[i]);s&&n.push(s)}return n}getDependency(t,e){let n=t+":"+e,i=this.cache.get(n);if(!i){switch(t){case"scene":i=this.loadScene(e);break;case"node":i=this._invokeOne(function(s){return s.loadNode&&s.loadNode(e)});break;case"mesh":i=this._invokeOne(function(s){return s.loadMesh&&s.loadMesh(e)});break;case"accessor":i=this.loadAccessor(e);break;case"bufferView":i=this._invokeOne(function(s){return s.loadBufferView&&s.loadBufferView(e)});break;case"buffer":i=this.loadBuffer(e);break;case"material":i=this._invokeOne(function(s){return s.loadMaterial&&s.loadMaterial(e)});break;case"texture":i=this._invokeOne(function(s){return s.loadTexture&&s.loadTexture(e)});break;case"skin":i=this.loadSkin(e);break;case"animation":i=this._invokeOne(function(s){return s.loadAnimation&&s.loadAnimation(e)});break;case"camera":i=this.loadCamera(e);break;default:if(i=this._invokeOne(function(s){return s!=this&&s.getDependency&&s.getDependency(t,e)}),!i)throw new Error("Unknown type: "+t);break}this.cache.add(n,i)}return i}getDependencies(t){let e=this.cache.get(t);if(!e){let n=this,i=this.json[t+(t==="mesh"?"es":"s")]||[];e=Promise.all(i.map(function(s,r){return n.getDependency(t,r)})),this.cache.add(t,e)}return e}loadBuffer(t){let e=this.json.buffers[t],n=this.fileLoader;if(e.type&&e.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+e.type+" buffer type is not supported.");if(e.uri===void 0&&t===0)return Promise.resolve(this.extensions[_t.KHR_BINARY_GLTF].body);let i=this.options;return new Promise(function(s,r){n.load(dn.resolveURL(e.uri,i.path),s,void 0,function(){r(new Error('THREE.GLTFLoader: Failed to load buffer "'+e.uri+'".'))})})}loadBufferView(t){let e=this.json.bufferViews[t];return this.getDependency("buffer",e.buffer).then(function(n){let i=e.byteLength||0,s=e.byteOffset||0;return n.slice(s,s+i)})}loadAccessor(t){let e=this,n=this.json,i=this.json.accessors[t];if(i.bufferView===void 0&&i.sparse===void 0){let r=Sa[i.type],o=ki[i.componentType],a=i.normalized===!0,l=new o(i.count*r);return Promise.resolve(new kt(l,r,a))}let s=[];return i.bufferView!==void 0?s.push(this.getDependency("bufferView",i.bufferView)):s.push(null),i.sparse!==void 0&&(s.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),s.push(this.getDependency("bufferView",i.sparse.values.bufferView))),Promise.all(s).then(function(r){let o=r[0],a=Sa[i.type],l=ki[i.componentType],h=l.BYTES_PER_ELEMENT,u=h*a,f=i.byteOffset||0,d=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,p=i.normalized===!0,y,g;if(d&&d!==u){let M=Math.floor(f/d),A="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+M+":"+i.count,R=e.cache.get(A);R||(y=new l(o,M*d,i.count*d/h),R=new Ai(y,d/h),e.cache.add(A,R)),g=new Ei(R,a,f%d/h,p)}else o===null?y=new l(i.count*a):y=new l(o,f,i.count*a),g=new kt(y,a,p);if(i.sparse!==void 0){let M=Sa.SCALAR,A=ki[i.sparse.indices.componentType],R=i.sparse.indices.byteOffset||0,T=i.sparse.values.byteOffset||0,C=new A(r[1],R,i.sparse.count*M),S=new l(r[2],T,i.sparse.count*a);o!==null&&(g=new kt(g.array.slice(),g.itemSize,g.normalized)),g.normalized=!1;for(let L=0,D=C.length;L<D;L++){let z=C[L];if(g.setX(z,S[L*a]),a>=2&&g.setY(z,S[L*a+1]),a>=3&&g.setZ(z,S[L*a+2]),a>=4&&g.setW(z,S[L*a+3]),a>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}g.normalized=p}return g})}loadTexture(t){let e=this.json,n=this.options,s=e.textures[t].source,r=e.images[s],o=this.textureLoader;if(r.uri){let a=n.manager.getHandler(r.uri);a!==null&&(o=a)}return this.loadTextureImage(t,s,o)}loadTextureImage(t,e,n){let i=this,s=this.json,r=s.textures[t],o=s.images[e],a=(o.uri||o.bufferView)+":"+r.sampler;if(this.textureCache[a])return this.textureCache[a];let l=this.loadImageSource(e,n).then(function(h){h.flipY=!1,h.name=r.name||o.name||"",h.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(h.name=o.uri);let f=(s.samplers||{})[r.sampler]||{};return h.magFilter=Ac[f.magFilter]||Oi,h.minFilter=Ac[f.minFilter]||Ls,h.wrapS=Ec[f.wrapS]||cn,h.wrapT=Ec[f.wrapT]||cn,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==wi&&h.minFilter!==Oi,i.associations.set(h,{textures:t}),h}).catch(function(){return null});return this.textureCache[a]=l,l}loadImageSource(t,e){let n=this,i=this.json,s=this.options;if(this.sourceCache[t]!==void 0)return this.sourceCache[t].then(u=>u.clone());let r=i.images[t],o=self.URL||self.webkitURL,a=r.uri||"",l=!1;if(r.bufferView!==void 0)a=n.getDependency("bufferView",r.bufferView).then(function(u){l=!0;let f=new Blob([u],{type:r.mimeType});return a=o.createObjectURL(f),a});else if(r.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+t+" is missing URI and bufferView");let h=Promise.resolve(a).then(function(u){return new Promise(function(f,d){let p=f;e.isImageBitmapLoader===!0&&(p=function(y){let g=new we(y);g.needsUpdate=!0,f(g)}),e.load(dn.resolveURL(u,s.path),p,void 0,d)})}).then(function(u){return l===!0&&o.revokeObjectURL(a),Ke(u,r),u.userData.mimeType=r.mimeType||sp(r.uri),u}).catch(function(u){throw console.error("THREE.GLTFLoader: Couldn't load texture",a),u});return this.sourceCache[t]=h,h}assignTexture(t,e,n,i){let s=this;return this.getDependency("texture",n.index).then(function(r){if(!r)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(r=r.clone(),r.channel=n.texCoord),s.extensions[_t.KHR_TEXTURE_TRANSFORM]){let o=n.extensions!==void 0?n.extensions[_t.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let a=s.associations.get(r);r=s.extensions[_t.KHR_TEXTURE_TRANSFORM].extendTexture(r,o),s.associations.set(r,a)}}return i!==void 0&&(r.colorSpace=i),t[e]=r,r})}assignFinalMaterial(t){let e=t.geometry,n=t.material,i=e.attributes.tangent===void 0,s=e.attributes.color!==void 0,r=e.attributes.normal===void 0;if(t.isPoints){let o="PointsMaterial:"+n.uuid,a=this.cache.get(o);a||(a=new Ci,Te.prototype.copy.call(a,n),a.color.copy(n.color),a.map=n.map,a.sizeAttenuation=!1,this.cache.add(o,a)),n=a}else if(t.isLine){let o="LineBasicMaterial:"+n.uuid,a=this.cache.get(o);a||(a=new Cn,Te.prototype.copy.call(a,n),a.color.copy(n.color),a.map=n.map,this.cache.add(o,a)),n=a}if(i||s||r){let o="ClonedMaterial:"+n.uuid+":";i&&(o+="derivative-tangents:"),s&&(o+="vertex-colors:"),r&&(o+="flat-shading:");let a=this.cache.get(o);a||(a=n.clone(),s&&(a.vertexColors=!0),r&&(a.flatShading=!0),i&&(a.normalScale&&(a.normalScale.y*=-1),a.clearcoatNormalScale&&(a.clearcoatNormalScale.y*=-1)),this.cache.add(o,a),this.associations.set(a,this.associations.get(n))),n=a}t.material=n}getMaterialType(){return ze}loadMaterial(t){let e=this,n=this.json,i=this.extensions,s=n.materials[t],r,o={},a=s.extensions||{},l=[];if(a[_t.KHR_MATERIALS_UNLIT]){let u=i[_t.KHR_MATERIALS_UNLIT];r=u.getMaterialType(),l.push(u.extendParams(o,s,e))}else{let u=s.pbrMetallicRoughness||{};if(o.color=new lt(1,1,1),o.opacity=1,Array.isArray(u.baseColorFactor)){let f=u.baseColorFactor;o.color.setRGB(f[0],f[1],f[2],me),o.opacity=f[3]}u.baseColorTexture!==void 0&&l.push(e.assignTexture(o,"map",u.baseColorTexture,Nt)),o.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,o.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(l.push(e.assignTexture(o,"metalnessMap",u.metallicRoughnessTexture)),l.push(e.assignTexture(o,"roughnessMap",u.metallicRoughnessTexture))),r=this._invokeOne(function(f){return f.getMaterialType&&f.getMaterialType(t)}),l.push(Promise.all(this._invokeAll(function(f){return f.extendMaterialParams&&f.extendMaterialParams(t,o)})))}s.doubleSided===!0&&(o.side=Ps);let h=s.alphaMode||wa.OPAQUE;if(h===wa.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,h===wa.MASK&&(o.alphaTest=s.alphaCutoff!==void 0?s.alphaCutoff:.5)),s.normalTexture!==void 0&&r!==At&&(l.push(e.assignTexture(o,"normalMap",s.normalTexture)),o.normalScale=new st(1,1),s.normalTexture.scale!==void 0)){let u=s.normalTexture.scale;o.normalScale.set(u,u)}if(s.occlusionTexture!==void 0&&r!==At&&(l.push(e.assignTexture(o,"aoMap",s.occlusionTexture)),s.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=s.occlusionTexture.strength)),s.emissiveFactor!==void 0&&r!==At){let u=s.emissiveFactor;o.emissive=new lt().setRGB(u[0],u[1],u[2],me)}return s.emissiveTexture!==void 0&&r!==At&&l.push(e.assignTexture(o,"emissiveMap",s.emissiveTexture,Nt)),Promise.all(l).then(function(){let u=new r(o);return s.name&&(u.name=s.name),Ke(u,s),e.associations.set(u,{materials:t}),s.extensions&&si(i,u,s),u})}createUniqueName(t){let e=wt.sanitizeNodeName(t||"");return e in this.nodeNamesUsed?e+"_"+ ++this.nodeNamesUsed[e]:(this.nodeNamesUsed[e]=0,e)}loadGeometries(t){let e=this,n=this.extensions,i=this.primitiveCache;function s(o){return n[_t.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,e).then(function(a){return Rc(a,o,e)})}let r=[];for(let o=0,a=t.length;o<a;o++){let l=t[o],h=ip(l),u=i[h];if(u)r.push(u.promise);else{let f;l.extensions&&l.extensions[_t.KHR_DRACO_MESH_COMPRESSION]?f=s(l):f=Rc(new Vt,l,e),i[h]={primitive:l,promise:f},r.push(f)}}return Promise.all(r)}loadMesh(t){let e=this,n=this.json,i=this.extensions,s=n.meshes[t],r=s.primitives,o=[];for(let a=0,l=r.length;a<l;a++){let h=r[a].material===void 0?tp(this.cache):this.getDependency("material",r[a].material);o.push(h)}return o.push(e.loadGeometries(r)),Promise.all(o).then(function(a){let l=a.slice(0,a.length-1),h=a[a.length-1],u=[];for(let d=0,p=h.length;d<p;d++){let y=h[d],g=r[d],M,A=l[d];if(g.mode===Ee.TRIANGLES||g.mode===Ee.TRIANGLE_STRIP||g.mode===Ee.TRIANGLE_FAN||g.mode===void 0)M=s.isSkinnedMesh===!0?new cs(y,A):new Ct(y,A),M.isSkinnedMesh===!0&&M.normalizeSkinWeights(),g.mode===Ee.TRIANGLE_STRIP?M.geometry=ba(M.geometry,Ds):g.mode===Ee.TRIANGLE_FAN&&(M.geometry=ba(M.geometry,zi));else if(g.mode===Ee.LINES)M=new jn(y,A);else if(g.mode===Ee.LINE_STRIP)M=new $n(y,A);else if(g.mode===Ee.LINE_LOOP)M=new fs(y,A);else if(g.mode===Ee.POINTS)M=new ds(y,A);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+g.mode);Object.keys(M.geometry.morphAttributes).length>0&&np(M,s),M.name=e.createUniqueName(s.name||"mesh_"+t),Ke(M,s),g.extensions&&si(i,M,g),e.assignFinalMaterial(M),u.push(M)}for(let d=0,p=u.length;d<p;d++)e.associations.set(u[d],{meshes:t,primitives:d});if(u.length===1)return s.extensions&&si(i,u[0],s),u[0];let f=new xt;s.extensions&&si(i,f,s),e.associations.set(f,{meshes:t});for(let d=0,p=u.length;d<p;d++)f.add(u[d]);return f})}loadCamera(t){let e,n=this.json.cameras[t],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?e=new Jn(_a.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2e6):n.type==="orthographic"&&(e=new Fi(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar)),n.name&&(e.name=this.createUniqueName(n.name)),Ke(e,n),Promise.resolve(e)}loadSkin(t){let e=this.json.skins[t],n=[];for(let i=0,s=e.joints.length;i<s;i++)n.push(this._loadNodeShallow(e.joints[i]));return e.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",e.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(i){let s=i.pop(),r=i,o=[],a=[];for(let l=0,h=r.length;l<h;l++){let u=r[l];if(u){o.push(u);let f=new at;s!==null&&f.fromArray(s.array,l*16),a.push(f)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',e.joints[l])}return new us(o,a)})}loadAnimation(t){let e=this.json,n=this,i=e.animations[t],s=i.name?i.name:"animation_"+t,r=[],o=[],a=[],l=[],h=[];for(let u=0,f=i.channels.length;u<f;u++){let d=i.channels[u],p=i.samplers[d.sampler],y=d.target,g=y.node,M=i.parameters!==void 0?i.parameters[p.input]:p.input,A=i.parameters!==void 0?i.parameters[p.output]:p.output;y.node!==void 0&&(r.push(this.getDependency("node",g)),o.push(this.getDependency("accessor",M)),a.push(this.getDependency("accessor",A)),l.push(p),h.push(y))}return Promise.all([Promise.all(r),Promise.all(o),Promise.all(a),Promise.all(l),Promise.all(h)]).then(function(u){let f=u[0],d=u[1],p=u[2],y=u[3],g=u[4],M=[];for(let R=0,T=f.length;R<T;R++){let C=f[R],S=d[R],L=p[R],D=y[R],z=g[R];if(C===void 0)continue;C.updateMatrix&&C.updateMatrix();let W=n._createAnimationTracks(C,S,L,D,z);if(W)for(let q=0;q<W.length;q++)M.push(W[q])}let A=new ei(s,void 0,M);return Ke(A,i),A})}createNodeMesh(t){let e=this.json,n=this,i=e.nodes[t];return i.mesh===void 0?null:n.getDependency("mesh",i.mesh).then(function(s){let r=n._getNodeRef(n.meshCache,i.mesh,s);return i.weights!==void 0&&r.traverse(function(o){if(o.isMesh)for(let a=0,l=i.weights.length;a<l;a++)o.morphTargetInfluences[a]=i.weights[a]}),r})}loadNode(t){let e=this.json,n=this,i=e.nodes[t],s=n._loadNodeShallow(t),r=[],o=i.children||[];for(let l=0,h=o.length;l<h;l++)r.push(n.getDependency("node",o[l]));let a=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([s,Promise.all(r),a]).then(function(l){let h=l[0],u=l[1],f=l[2];f!==null&&h.traverse(function(d){d.isSkinnedMesh&&d.bind(f,rp)});for(let d=0,p=u.length;d<p;d++)h.add(u[d]);return h})}_loadNodeShallow(t){let e=this.json,n=this.extensions,i=this;if(this.nodeCache[t]!==void 0)return this.nodeCache[t];let s=e.nodes[t],r=s.name?i.createUniqueName(s.name):"",o=[],a=i._invokeOne(function(l){return l.createNodeMesh&&l.createNodeMesh(t)});return a&&o.push(a),s.camera!==void 0&&o.push(i.getDependency("camera",s.camera).then(function(l){return i._getNodeRef(i.cameraCache,s.camera,l)})),i._invokeAll(function(l){return l.createNodeAttachment&&l.createNodeAttachment(t)}).forEach(function(l){o.push(l)}),this.nodeCache[t]=Promise.all(o).then(function(l){let h;if(s.isBone===!0?h=new Ri:l.length>1?h=new xt:l.length===1?h=l[0]:h=new It,h!==l[0])for(let u=0,f=l.length;u<f;u++)h.add(l[u]);if(s.name&&(h.userData.name=s.name,h.name=r),Ke(h,s),s.extensions&&si(n,h,s),s.matrix!==void 0){let u=new at;u.fromArray(s.matrix),h.applyMatrix4(u)}else s.translation!==void 0&&h.position.fromArray(s.translation),s.rotation!==void 0&&h.quaternion.fromArray(s.rotation),s.scale!==void 0&&h.scale.fromArray(s.scale);if(!i.associations.has(h))i.associations.set(h,{});else if(s.mesh!==void 0&&i.meshCache.refs[s.mesh]>1){let u=i.associations.get(h);i.associations.set(h,{...u})}return i.associations.get(h).nodes=t,h}),this.nodeCache[t]}loadScene(t){let e=this.extensions,n=this.json.scenes[t],i=this,s=new xt;n.name&&(s.name=i.createUniqueName(n.name)),Ke(s,n),n.extensions&&si(e,s,n);let r=n.nodes||[],o=[];for(let a=0,l=r.length;a<l;a++)o.push(i.getDependency("node",r[a]));return Promise.all(o).then(function(a){for(let h=0,u=a.length;h<u;h++)s.add(a[h]);let l=h=>{let u=new Map;for(let[f,d]of i.associations)(f instanceof Te||f instanceof we)&&u.set(f,d);return h.traverse(f=>{let d=i.associations.get(f);d!=null&&u.set(f,d)}),u};return i.associations=l(s),s})}_createAnimationTracks(t,e,n,i,s){let r=[],o=t.name?t.name:t.uuid,a=[];Pn[s.path]===Pn.weights?t.traverse(function(f){f.morphTargetInfluences&&a.push(f.name?f.name:f.uuid)}):a.push(o);let l;switch(Pn[s.path]){case Pn.weights:l=Xe;break;case Pn.rotation:l=qe;break;case Pn.translation:case Pn.scale:l=Ye;break;default:switch(n.itemSize){case 1:l=Xe;break;case 2:case 3:default:l=Ye;break}break}let h=i.interpolation!==void 0?Qd[i.interpolation]:Zn,u=this._getArrayFromAccessor(n);for(let f=0,d=a.length;f<d;f++){let p=new l(a[f]+"."+Pn[s.path],e.array,u,h);i.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(p),r.push(p)}return r}_getArrayFromAccessor(t){let e=t.array;if(t.normalized){let n=Ja(e.constructor),i=new Float32Array(e.length);for(let s=0,r=e.length;s<r;s++)i[s]=e[s]*n;e=i}return e}_createCubicSplineTrackInterpolant(t){t.createInterpolant=function(n){let i=this instanceof qe?Za:Hr;return new i(this.times,this.values,this.getValueSize()/3,n)},t.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function op(c,t,e){let n=t.attributes,i=new ie;if(n.POSITION!==void 0){let o=e.json.accessors[n.POSITION],a=o.min,l=o.max;if(a!==void 0&&l!==void 0){if(i.set(new I(a[0],a[1],a[2]),new I(l[0],l[1],l[2])),o.normalized){let h=Ja(ki[o.componentType]);i.min.multiplyScalar(h),i.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let s=t.targets;if(s!==void 0){let o=new I,a=new I;for(let l=0,h=s.length;l<h;l++){let u=s[l];if(u.POSITION!==void 0){let f=e.json.accessors[u.POSITION],d=f.min,p=f.max;if(d!==void 0&&p!==void 0){if(a.setX(Math.max(Math.abs(d[0]),Math.abs(p[0]))),a.setY(Math.max(Math.abs(d[1]),Math.abs(p[1]))),a.setZ(Math.max(Math.abs(d[2]),Math.abs(p[2]))),f.normalized){let y=Ja(ki[f.componentType]);a.multiplyScalar(y)}o.max(a)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}i.expandByVector(o)}c.boundingBox=i;let r=new le;i.getCenter(r.center),r.radius=i.min.distanceTo(i.max)/2,c.boundingSphere=r}function Rc(c,t,e){let n=t.attributes,i=[];function s(r,o){return e.getDependency("accessor",r).then(function(a){c.setAttribute(o,a)})}for(let r in n){let o=Ka[r]||r.toLowerCase();o in c.attributes||i.push(s(n[r],o))}if(t.indices!==void 0&&!c.index){let r=e.getDependency("accessor",t.indices).then(function(o){c.setIndex(o)});i.push(r)}return ne.workingColorSpace!==me&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${ne.workingColorSpace}" not supported.`),Ke(c,t),op(c,t,e),Promise.all(i).then(function(){return t.targets!==void 0?ep(c,t.targets,e):c})}var ye={};ye.supported=!0;ye.ready=Promise.resolve();function _e(c){if(!c)throw new Error("Assertion failed")}function Gr(c){return c>>>1^-(c&1)}ye.decodeVertexBuffer=(c,t,e,n,i)=>{_e(n[0]===160||n[0]===161);let s=n[0]&15,r=Math.min(8192/e&-16,256),o=new Uint8Array(r*e),a=s===0?e:e+e/4,l=n.length-a,h=n.slice(l,l+e),u=s===0?null:n.slice(l+e,l+a),f=1,d=[[0,2,4,8],[0,1,2,4],[1,2,4,8]];for(let y=0;y<t;y+=r){let g=Math.min(t-y,r),M=(g+15&-16)>>>4,A=(M+3&-4)>>>2,R=f;f+=s===0?0:e/4,o.fill(0);for(let T=0;T<e;T++){let C=T*g,S=s===0?0:n[R+(T>>>2)]>>>((T&3)<<1)&3;if(S===2)continue;if(S===3){o.set(n.subarray(f,f+g),C),f+=g;continue}let L=f;f+=A;for(let D=0;D<M;D++){let z=n[L+(D>>>2)]>>>((D&3)<<1)&3,W=d[s===0?0:S+1][z],q=C+(D<<4);if(W!==0)if(W===1){let Z=f;f+=2;for(let j=0;j<16;j++){let O=j&7,V=n[Z+(j>>>3)]>>>O&1;V===1&&(V=n[f++]),o[q+j]=V}}else if(W===2){let Z=f;f+=4;for(let j=0;j<16;j++){let O=6-((j&3)<<1),V=n[Z+(j>>>2)]>>>O&3;V===3&&(V=n[f++]),o[q+j]=V}}else if(W===4){let Z=f;f+=8;for(let j=0;j<16;j++){let O=4-((j&1)<<2),V=n[Z+(j>>>1)]>>>O&15;V===15&&(V=n[f++]),o[q+j]=V}}else o.set(n.subarray(f,f+16),q),f+=16}}for(let T=0;T<g;T++){let C=y+T;for(let S=0;S<e;S+=4){let L=s===0?0:u[S>>>2]&3;if(_e(L!==3),L===0)for(let D=S;D<S+4;D++){let z=Gr(o[D*g+T]),W=h[D]+z&255,q=C*e+D;c[q]=h[D]=W}else if(L===1)for(let D=S;D<S+4;D+=2){let z=Gr(o[D*g+T]+(o[(D+1)*g+T]<<8)),W=h[D]+(h[D+1]<<8);W=W+z&65535;let q=C*e+D;c[q]=h[D]=W&255,c[q+1]=h[D+1]=W>>>8}else if(L===2){let D=S,z=o[D*g+T]+(o[(D+1)*g+T]<<8)+(o[(D+2)*g+T]<<16)+(o[(D+3)*g+T]<<24),W=h[D]+(h[D+1]<<8)+(h[D+2]<<16)+(h[D+3]<<24),q=u[S>>>2]>>>4;W=W^(z>>>q|z<<32-q);let Z=C*e+D;c[Z]=h[D]=W&255,c[Z+1]=h[D+1]=W>>>8&255,c[Z+2]=h[D+2]=W>>>16&255,c[Z+3]=h[D+3]=W>>>24}}}}let p=Math.max(a,s===0?32:24);if(_e(f==n.length-p),i==="OCTAHEDRAL"){_e(e===4||e===8);let y=new(e===4?Int8Array:Int16Array)(c.buffer,c.byteOffset,t*4),g=e===4?127:32767;for(let M=0;M<t*4;M+=4){let A=y[M+0],R=y[M+1],T=y[M+2];A/=T,R/=T;let C=1-Math.abs(A)-Math.abs(R),S=Math.max(-C,0);A-=A>=0?S:-S,R-=R>=0?S:-S;let L=g/Math.sqrt(A*A+R*R+C*C);y[M+0]=Math.round(A*L),y[M+1]=Math.round(R*L),y[M+2]=Math.round(C*L)}}else if(i==="QUATERNION"){_e(e===8);let y=new Int16Array(c.buffer,c.byteOffset,t*4);for(let g=0;g<t*4;g+=4){let M=y[g+3],A=M&3,R=Math.SQRT1_2/(M|3),T=y[g+0]*R,C=y[g+1]*R,S=y[g+2]*R,L=Math.sqrt(Math.max(0,1-T*T-C*C-S*S));y[g+(A+1)%4]=Math.round(T*32767),y[g+(A+2)%4]=Math.round(C*32767),y[g+(A+3)%4]=Math.round(S*32767),y[g+(A+0)%4]=Math.round(L*32767)}}else if(i==="EXPONENTIAL"){_e((e&3)===0);let y=new Uint32Array(1),g=new Float32Array(y.buffer),M=new Int32Array(c.buffer,c.byteOffset,t*(e/4)),A=new Float32Array(c.buffer,c.byteOffset,t*(e/4));for(let R=0;R<t*(e/4);R++){let T=M[R],C=T>>24,S=T<<8>>8;y[0]=C+127<<23,A[R]=g[0]*S}}else if(i==="COLOR"){_e(e===4||e===8);let y=(1<<e*2)-1,g=new(e===4?Uint8Array:Uint16Array)(c.buffer,c.byteOffset,t*4),M=new(e===4?Int8Array:Int16Array)(c.buffer,c.byteOffset,t*4);for(let A=0;A<t*4;A+=4){let R=g[A+0],T=M[A+1],C=M[A+2],S=g[A+3],D=(1<<31-Math.clz32(S)+1)-1,z=R+T-C,W=R+C,q=R-T-C,Z=S&D>>1;Z=Z<<1|Z&1;let j=y/D;g[A+0]=Math.round(z*j),g[A+1]=Math.round(W*j),g[A+2]=Math.round(q*j),g[A+3]=Math.round(Z*j)}}};function ri(c,t){return c[c.offset-1-t&c.length-1]}function Ht(c,t){let e=c.offset;c[e]=t,c.offset=e+1&c.length-1}ye.decodeIndexBuffer=(c,t,e,n)=>{_e(n[0]===225),_e(t%3===0),_e(e===2||e===4);let i;e===2?i=new Uint16Array(c.buffer):i=new Uint32Array(c.buffer);let s=t/3,r=1,o=r+s,a=n.length-16;function l(){let g=0;for(let M=0;;M+=7){let A=n[o++];if(g|=(A&127)<<M,A<128)return g}}let h=0,u=0,f=new Uint32Array(32),d=new Uint32Array(16);f.offset=0,d.offset=0;function p(g){return u+=Gr(g)}let y=0;for(let g=0;g<s;g++){let M=n[r++],A=M>>>4,R=M&15;if(A<15){let T=ri(f,(A<<1)+0),C=ri(f,(A<<1)+1),S=-1;if(R===0)S=h++,Ht(d,S);else if(R<13)S=ri(d,R);else if(R===13)S=--u,Ht(d,S);else if(R===14)S=++u,Ht(d,S);else if(R===15){let L=l();S=p(L),Ht(d,S)}Ht(f,C),Ht(f,S),Ht(f,S),Ht(f,T),i[y++]=T,i[y++]=C,i[y++]=S}else{let T=-1,C=-1,S=-1;if(R<14){let L=n[a+R],D=L>>>4,z=L&15;T=h++,D===0?C=h++:C=ri(d,D-1),z===0?S=h++:S=ri(d,z-1),Ht(d,T),D===0&&Ht(d,C),z===0&&Ht(d,S)}else{let L=n[o++];L===0&&(h=0);let D=L>>>4,z=L&15;R===14?T=h++:T=p(l()),D===0?C=h++:D===15?C=p(l()):C=ri(d,D-1),z===0?S=h++:z===15?S=p(l()):S=ri(d,z-1),Ht(d,T),(D===0||D===15)&&Ht(d,C),(z===0||z===15)&&Ht(d,S)}Ht(f,T),Ht(f,C),Ht(f,C),Ht(f,S),Ht(f,S),Ht(f,T),i[y++]=T,i[y++]=C,i[y++]=S}}};ye.decodeIndexSequence=(c,t,e,n)=>{_e(n[0]===209),_e(e===2||e===4);let i;e===2?i=new Uint16Array(c.buffer):i=new Uint32Array(c.buffer);let s=1;function r(){let a=0;for(let l=0;;l+=7){let h=n[s++];if(a|=(h&127)<<l,h<128)return a}}let o=new Uint32Array(2);for(let a=0;a<t;a++){let l=r(),h=l&1,u=Gr(l>>>1);i[a]=o[h]+=u}};ye.decodeGltfBuffer=(c,t,e,n,i,s)=>{let r={ATTRIBUTES:ye.decodeVertexBuffer,TRIANGLES:ye.decodeIndexBuffer,INDICES:ye.decodeIndexSequence};_e(r[i]!==void 0),r[i](c,t,e,n,s)};ye.decodeGltfBufferAsync=(c,t,e,n,i)=>{let s=new Uint8Array(c*t);return ye.decodeGltfBuffer(s,c,t,e,n,i),Promise.resolve(s)};var Ut=[{x:-42,z:-2,code:"A"},{x:0,z:-19,code:"B"},{x:42,z:-1,code:"C"}],Qa={x:14.5,z:11.5},Je={x:69,z:45},Kt={x:75,z:51,half:6,lane:2.56},Ln={x:0,z:21,r:8.7},gt={x:-41,z:-29.5,hx:12.5,hz:8},Et={x:41,z:-29.5,hx:12,hz:8},Ft={x:30,z:43.2},Wr=(c,t,e,n=0)=>Math.abs(c-e.x)<e.hx+n&&Math.abs(t-e.z)<e.hz+n;function Xr(c,t){let e=t==="S"||t==="E"?1:-1;return t==="S"||t==="N"?{x:t==="S"?[-39.2,6.6,39.2][c]:[-23,8,23][c],z:44.6*e,dx:0,dz:-e,len:t==="S"?13:11}:{x:68.6*e,z:[-12,0,12][c],dx:-e,dz:0,len:11}}var $e=6,Ic=2.9;function tl(c){let t=Kt.x+c*Kt.lane,e=Kt.z+c*Kt.lane,n=7,i=[],s=(r,o,a)=>{for(let l=0;l<=10;l++){let h=a-l/10*(Math.PI/2);i.push([r+Math.cos(h)*n,o+Math.sin(h)*n])}};return s(t-n,e-n,Math.PI/2),s(t-n,-e+n,0),s(-t+n,-e+n,-Math.PI/2),s(-t+n,e-n,-Math.PI),c<0&&i.reverse(),new ja(i,!0)}var ja=class{constructor(t,e){this.p=e?t.concat([t[0]]):t,this.closed=e,this.s=[0];for(let n=1;n<this.p.length;n++)this.s.push(this.s[n-1]+Math.hypot(this.p[n][0]-this.p[n-1][0],this.p[n][1]-this.p[n-1][1]));this.length=this.s[this.s.length-1]}at(t,e={}){let n=this.length;t=this.closed?(t%n+n)%n:Math.max(0,Math.min(n,t));let i=0,s=this.s.length-1;for(;s-i>1;){let l=i+s>>1;this.s[l]<=t?i=l:s=l}let r=(t-this.s[i])/(this.s[s]-this.s[i]||1),o=this.p[i],a=this.p[s];return e.x=o[0]+(a[0]-o[0])*r,e.z=o[1]+(a[1]-o[1])*r,e}near(t,e){let n=0,i=1e9,s={};for(let r=0;r<this.length;r+=.25){this.at(r,s);let o=Math.hypot(s.x-t,s.z-e);o<i&&(i=o,n=r)}return n}};var Pc={box:new Ae,cyl:new In(.5,.5,1,14),ball:new We(.5,14,10)};function el(c){let t=new Vt;for(let i of["position","normal","uv"]){let s=c.getAttribute(i);s&&t.setAttribute(i,new kt(s.array,s.itemSize,s.normalized))}c.index&&t.setIndex(new kt(c.index.array,1));let e=c.getAttribute("normal"),n=new Float32Array(e.count*3);for(let i=0;i<e.count;i++){let s=.8+.2*e.getY(i)+.07*e.getZ(i)+.04*e.getX(i);n.fill(Math.min(1,e.getY(i)<-.5?.74:s),i*3,i*3+3)}return t.setAttribute("color",new kt(n,3)),t}var ap=null,Wt=class{constructor(){this.parts={},this.o=new It,this.base=new at}at(t=0,e=0,n=0,i=0){let s=new It;return s.position.set(t,e,n),s.rotation.y=i,s.updateMatrix(),this.base=s.matrix.clone(),this}put(t,e,n,i,s,r,o,a,l,h=0,u=0,f=0){var p,y;let d=this.o;return d.position.set(i,s,r),d.rotation.set(u,h,f,"YXZ"),d.scale.set(o,a,l),d.updateMatrix(),((p=this.parts)[y=t+"|"+e]||(p[y]=[])).push([this.base.clone().multiply(d.matrix),n]),this}box(t,...e){return this.put("box","solid",t,...e)}cyl(t,...e){return this.put("cyl","solid",t,...e)}ball(t,...e){return this.put("ball","solid",t,...e)}lit(t,...e){return this.put("box","lit",t,...e)}light(t,e,...n){return this.put(t,"light",e,...n)}build(t=!0){let e=new xt,n=new lt;for(let[i,s]of Object.entries(this.parts)){let[r,o]=i.split("|"),a=o==="lit"?new ge(ap||(ap=el(Pc.box)),new At({vertexColors:!0}),s.length):new ge(Pc[r],o==="light"?new At:new Di,s.length);s.forEach(([l,h],u)=>{a.setMatrixAt(u,l),a.setColorAt(u,n.set(h))}),a.castShadow=t&&o==="solid",a.receiveShadow=o==="solid",a.userData.kind=o,e.add(a)}return this.parts={},e}};function re(c,t,e){let n=document.createElement("canvas");n.width=c,n.height=t,e(n.getContext("2d"),c,t);let i=new Qn(n);return i.colorSpace=Nt,i.anisotropy=8,i}function Re(c,t,e,n={}){let i=new Ct(new Zt(c,t),new(n.basic?At:Di)({map:e,transparent:!!n.transparent}));return i.receiveShadow=!n.basic,i}var Lc=8.2,lp=2.6,nl=5.2,qr=class{constructor(){this.t=0}update(t){this.t=(this.t+t)%29}get cars(){return this.t<16?this.t>14?"yellow":"green":"red"}get walk(){return this.t>18&&this.t<24}},Yr=class{constructor(t){Object.assign(this,t),this.cars=[],this.loops={1:tl(1),[-1]:tl(-1)},this.zebras={};for(let e of[1,-1])this.zebras[e]=[this.loops[e].near(0,Kt.z+e*Kt.lane),this.loops[e].near(0,-Kt.z-e*Kt.lane)];this.spots=t.ramps.map(e=>{let n=Xr(e.i,e.side);return Object.assign(n,{s:this.loops[-1].near(n.x,n.z),busy:null})}),this.tmp={},this.tmp2={},this.stopS=this.loops[-1].near(Ft.x-2,Kt.z-Kt.lane)}add(t,e,n,i,s,r){this.cars.push({obj:t,wheels:e,length:n,loop:i,s,v:Lc*.6,vmax:Lc*(.85+Math.random()*.25),roll:0,glow:r,brake:0,yaw:null,visits:0,plan:null,off:0})}onZebra(t){return this.cars.some(e=>e.obj.visible&&Math.abs(e.obj.position.z*t-Kt.z)<6&&Math.abs(e.obj.position.x)<2.6+e.length/2+(e.v>.4?1.2:0)&&(e.v>.4||Math.abs(e.obj.position.x)<2.4+e.length/2))}atStop(){return this.cars.find(t=>t.transit&&t.stand>.8)||null}gap(t,e){let n=this.loops[t.loop].length;return((e-t.s)%n+n)%n}update(t,e){for(let n of this.cars){let i=60;if(n.plan){this.onRamp(n,t);continue}for(let o of this.cars)o!==n&&o.loop===n.loop&&!(o.plan&&o.plan.deep)&&(i=Math.min(i,this.gap(n,o.s)-(n.length+o.length)/2-2.2));if(this.zebras[n.loop].forEach((o,a)=>{let l=this.gap(n,o)-n.length/2-4.2;(this.lights.cars!=="green"||e(a?-1:1))&&l>-.6&&l<45&&(l>n.v*n.v/(2*nl)-1||e(a?-1:1))?i=Math.min(i,l):l<=-.6&&l>-3.4&&e(a?-1:1)&&(i=0)}),n.loop===-1&&n.wish!=null){let o=this.spots[n.wish],a=this.gap(n,o.s)-5.5;if(o.busy)n.wish=null;else if(a<.35&&a>-1){o.busy=n,n.plan={q:o,t:0,dir:1},n.wish=null;continue}else a<30&&(i=Math.min(i,a+3.2))}if(n.transit&&n.loop===-1){let o=this.gap(n,this.stopS),a=this.loops[-1].length;n.stand>0?(n.stand-=t,i=0,n.stand<=0&&(n.stand=0,n.served=!0)):!n.served&&o<34?(i=Math.min(i,Math.max(0,o)),(o<.5||o>a-1)&&(n.stand=n.length>8?9:6.5)):n.served&&o>60&&o<a-60&&(n.served=!1);let l=o<24&&!n.served?1-Math.max(0,o-4)/20:n.served&&o>a-16?1-(a-o)/16:n.stand>0?1:0;n.side=1.35*l*l*(3-2*l)}let s=Math.min(n.vmax,Math.sqrt(Math.max(0,2*nl*.55*Math.max(0,i)))),r=Math.max(-nl*1.5,Math.min(lp,(s-n.v)/.25));n.v=Math.max(0,n.v+r*t),n.brake=r<-.5||n.v<.2?1:0,n.s+=n.v*t,this.place(n,t)}if((this.next=(this.next||6)-t)<0&&this.spots.length){this.next=9+Math.random()*8;let n=Math.floor(Math.random()*this.spots.length),i=this.spots[n];if(!i.busy&&!this.cars.some(s=>s.wish===n)){let s=this.cars.filter(r=>r.loop===-1&&!r.transit&&!r.plan&&r.wish==null&&this.gap(r,i.s)>35).sort((r,o)=>this.gap(r,i.s)-this.gap(o,i.s))[0];s&&(s.wish=n)}}}onRamp(t,e){let n=t.plan,i=n.q,s=this.loops[-1],r=7.5+i.len+7;if(n.dir===0){n.wait-=e,n.deep=!0,n.wait<0&&(n.dir=-1,n.t=r,n.go=!1,t.obj.visible=!0);return}let o=n.t<8?3.4:3.9;if(t.v+=(o-t.v)*Math.min(1,e*3),n.t+=n.dir*t.v*e,t.brake=n.dir>0?1:0,n.dir<0&&!n.go&&n.t<10.5){let d=i.s+5.5;if(this.cars.some(p=>p!==t&&p.loop===-1&&(!p.plan||!p.plan.deep)&&(this.gap(p,d)<30||this.gap({loop:-1,s:d},p.s)<9+p.length))){n.t-=n.dir*t.v*e,t.v=0,t.brake=1,n.deep=!0,this.look(t);return}n.go=!0}if(n.deep=n.dir>0?n.t>12:!n.go,n.go&&n.dir<0&&(t.s=i.s+5.5-Math.min(8,n.t)),n.dir>0&&n.t>=r){n.dir=0,n.wait=7+Math.random()*10,t.obj.visible=!1,t.visits++;return}if(n.dir<0&&n.t<=0){i.busy=null,t.plan=null,t.loop=-1,t.s=s.near(this.tmp.x??i.x,this.tmp.z??i.z),t.s=i.s+5.5;return}let a=d=>this.rampPos(i,d,n.dir),l=a(n.t+1.3),h=a(n.t-1.3),u=a(n.t);t.obj.position.set(u.x,u.y,u.z);let f=n.dir;this.aim(t,(l.x-h.x)*f,(l.y-h.y)*f,(l.z-h.z)*f,e,!0),t.roll+=t.v*e/.34,this.look(t)}rampPos(t,e,n){let i=this.loops[-1],s=1.45*n,r=-t.dz,o=t.dx,a={x:t.x+r*s,z:t.z+o*s};if(e<7.5){let u=i.at(t.s-5.5*n),f=Math.max(0,e/7.5),d=i.at(t.s-5.5*n+3.6*n),p=t.dz?{x:a.x,z:d.z}:{x:d.x,z:a.z},y=1-f;return{x:y*y*u.x+2*y*f*p.x+f*f*a.x,z:y*y*u.z+2*y*f*p.z+f*f*a.z,y:0}}let l=e-7.5,h=-Ic*Math.min(1,Math.max(0,l/t.len));return{x:a.x+t.dx*l,z:a.z+t.dz*l,y:h}}place(t,e){let n=t.length>8?2.9:1.35,i=this.loops[t.loop],s=i.at(t.s+n,this.tmp),r=s.x,o=s.z,a=i.at(t.s-n,this.tmp2),l=r-a.x,h=o-a.z,u=Math.hypot(l,h)||1,f=t.side||0,d=t.v>.2?Math.max(-.09,Math.min(.09,(f-(t.was||0))/Math.max(e,.001)/Math.max(1,t.v))):0;t.was=f,t.lean=(t.lean||0)+(d-(t.lean||0))*Math.min(1,e*5),t.obj.position.set((r+a.x)/2-h/u*f,0,(o+a.z)/2+l/u*f),this.aim(t,l-h*t.lean,0,h+l*t.lean,e),t.roll+=t.v*e/.34,this.look(t)}aim(t,e,n,i,s){let r=Math.atan2(e,i),o=0;if(t.yaw!=null){let a=r-t.yaw;a=Math.atan2(Math.sin(a),Math.cos(a)),o=t.v>1?Math.max(-.5,Math.min(.5,a/Math.max(s,.001)/t.v*2.7)):0}t.steer=(t.steer||0)+(o-(t.steer||0))*.2,t.yaw=r,t.obj.rotation.set(-Math.atan2(n,Math.hypot(e,i)),r,0,"YXZ")}look(t){for(let e of t.wheels)e.node.rotation.set(t.roll%6.28318,e.front?t.steer:0,0,"YXZ")}};function Dc(){let c=new xt,{hx:t,hz:e}=gt;c.position.set(gt.x,0,gt.z),c.name="football";let n=re(1024,656,(a,l,h)=>{for(let d=0;d<12;d++)a.fillStyle=d%2?"#3f8a47":"#4a9a50",a.fillRect(d*l/12,0,l/12+1,h);for(let d=0;d<9e3;d++)a.fillStyle=`rgba(${20+Math.random()*60},${70+Math.random()*80},30,.10)`,a.fillRect(Math.random()*l,Math.random()*h,2,3);let u=l/(t*2),f=.7*u;a.strokeStyle="#f4f7ee",a.lineWidth=.1*u,a.strokeRect(f,f,l-2*f,h-2*f),a.beginPath(),a.moveTo(l/2,f),a.lineTo(l/2,h-f),a.stroke(),a.beginPath(),a.arc(l/2,h/2,2*u,0,7),a.stroke(),a.fillStyle="#f4f7ee",a.beginPath(),a.arc(l/2,h/2,.14*u,0,7),a.fill();for(let d of[0,1]){let p=d?l-f:f;a.beginPath(),a.arc(p,h/2,3.6*u,d?Math.PI/2:-Math.PI/2,d?Math.PI*1.5:Math.PI/2),a.stroke()}}),i=Re(t*2,e*2,n);i.rotation.x=-Math.PI/2,i.position.y=.11,c.add(i);let s=new Wt,r=[];s.box(13225416,0,.05,0,t*2+.5,.1,e*2+.5);for(let a of[-1,1]){let l=a*(t-.7),h=a*1;for(let u of[-1.5,1.5])s.cyl(16250866,l,1.1,u,.1,2,.1),s.cyl(14344152,l+h*.5,1.15,u,.05,2.2,.05,0,0,a*.43);s.cyl(16250866,l,2.1,0,.1,3.1,.1,0,Math.PI/2);for(let u=0;u<=15;u++){let f=-1.5+u*.2;r.push(l,2.1,f,l+h,.1,f)}for(let u=1;u<=10;u++){let f=u/10;r.push(l+h*f,2.1-2*f,-1.5,l+h*f,2.1-2*f,1.5);for(let d of[-1.5,1.5])r.push(l,2.1-2*f,d,l+h*f,2.1-2*f,d)}}for(let a=-6;a<=6;a++)for(let l of[-1,1])(l<0||Math.abs(a)>1)&&s.cyl(5003861,a*t/6,.85,l*(e+.2),.06,1.7,.06);for(let a of[.5,1.1,1.68]){s.box(5003861,0,a,-e-.2,t*2,.04,.04);for(let l of[-1,1])s.box(5003861,l*(t*.6),a,e+.2,t*.8,.04,.04),s.box(5003861,l*t,a,0,.04,.04,e*2+.4)}c.add(s.build());let o=new Vt;return o.setAttribute("position",new Tt(r,3)),c.add(new jn(o,new Cn({color:15922672,transparent:!0,opacity:.55}))),c}function Nc(){let c=new xt;c.position.set(Et.x,0,Et.z),c.name="playground";let t=re(1024,682,(l,h,u)=>{l.fillStyle="#c96f4a",l.fillRect(0,0,h,u);let f=(d,p,y,g)=>{l.fillStyle=g,l.beginPath(),l.ellipse(d*h,p*u,y*h,y*h*.72,.4,0,7),l.fill()};f(.22,.3,.2,"#3f8f93"),f(.75,.68,.24,"#e0a84e"),f(.55,.2,.11,"#58a067");for(let d=0;d<26e3;d++)l.fillStyle=Math.random()<.5?"rgba(0,0,0,.09)":"rgba(255,255,255,.09)",l.fillRect(Math.random()*h,Math.random()*u,2,2)}),e=Re(Et.hx*2,Et.hz*2,t);e.rotation.x=-Math.PI/2,e.position.y=.12,c.add(e);let n=new Wt,i=10134949,s=12157261,r=13783100,o=3116947,a=15184447;n.box(13225416,0,.05,0,Et.hx*2+.4,.12,Et.hz*2+.4),n.at(-6.5,.1,-2.5);for(let l of[-.8,.8])for(let h of[-.8,.8])n.cyl(s,l,1.6,h,.13,3.2,.13);n.box(s,0,1.45,0,1.7,.1,1.7);for(let l of[-.8,.8])n.box(o,0,1.85,l,1.6,.7,.06);n.box(o,-.8,1.85,0,.06,.7,1.6),n.box(r,.42,3.45,0,1.25,.07,2,0,0,-.62),n.box(r,-.42,3.45,0,1.25,.07,2,0,0,.62),n.box(a,2.25,.8,0,3.15,.06,.74,0,0,-.46);for(let l of[-.38,.38])n.box(a,2.25,.92,l,3.15,.28,.05,0,0,-.46);n.box(a,3.85,.13,0,.6,.06,.74);for(let l=0;l<6;l++)n.cyl(i,-1.1-0*l,.25+l*.23,0,.045,.8,.045,0,Math.PI/2);for(let l of[-.4,.4])n.cyl(i,-1.1,.8,l,.06,1.6,.06);n.at(5.5,.1,-4.2);for(let l of[-2.3,2.3])for(let h of[-.8,.8])n.cyl(o,l,1.2,h*.55,.09,2.55,.09,0,-h*.36);n.cyl(o,0,2.4,0,.1,4.7,.1,0,0,Math.PI/2),n.at(5.2,.1,3.4),n.box(15125912,0,.1,0,3.6,.12,3);for(let l of[-1,1])n.box(s,0,.17,l*1.6,4,.3,.22),n.box(s,l*1.9,.17,0,.22,.3,3);n.cyl(r,.7,.28,.3,.22,.26,.22).cyl(o,-.6,.26,-.5,.2,.22,.2).ball(15125912,-.2,.15,.6,1.1,.5,.9),n.at(-1.2,.1,4),n.cyl(i,0,.25,0,.2,.5,.2),n.box(a,0,.52,0,3.4,.09,.3,.25,0,.1);for(let l of[.4,2])n.at(l,.1,-.6),n.cyl(i,0,.22,0,.2,.42,.2).ball(l>1?r:o,0,.6,0,.4,.42,.95).ball(l>1?r:o,0,.9,.42,.28,.3,.34);for(let l of[-8.5,-4.5,1.5])il(n.at(l,.1,7.1),Math.PI);return n.at(),c.add(n.build()),c}function il(c,t=0){let e=Math.cos(t),n=Math.sin(t),i=(r,o)=>[r*e+o*n,-r*n+o*e],s=(r,o,a,l,h,u,f,d=0)=>{let[p,y]=i(o,l);c.box(r,p,a,y,h,u,f,t,d)};for(let r of[-.18,0,.18])s(11104575,0,.45,r,1.8,.05,.14);for(let r of[.66,.84])s(11104575,0,r,-.28,1.8,.14,.04,-.18);for(let r of[-.75,.75])s(3095098,r,.22,0,.06,.44,.48),s(3095098,r,.68,-.26,.06,.55,.05,-.18)}function Uc(c,t){let e=new xt,n=new Wt,i=2897976,s=14276300;e.name="street";let r=h=>c.filter(u=>h.x?u.dx&&Math.sign(u.x)===h.x:u.dz&&Math.sign(u.z)===h.z).map(u=>[h.x?u.z:u.x,$e/2+.6]),o=(h,u,f,d)=>{let p=f.map(([g,M])=>[g-M,g+M]).sort((g,M)=>g[0]-M[0]),y=h;for(let[g,M]of p.concat([[u,u]]))g>y&&d((y+g)/2,g-y),y=Math.max(y,M)};for(let h of[-1,1])o(-Je.x,Je.x,r({z:h}).concat([[0,2.7]]),(u,f)=>n.box(s,u,.05,h*45.02,f,.22,.28)),o(-Je.z,Je.z,r({x:h}),(u,f)=>n.box(s,h*69.02,.05,u,.28,.22,f)),o(-Je.x,Je.x,[[0,2.7]],(u,f)=>n.box(s,u,.02,h*57.05,f,.2,.28));let a=[];for(let h of[-1,1])for(let u of[-1,1])for(let f of[0,1]){let d=u*3.1,p=h*(f?57.6:44.5),y=u>0?Math.PI/2:-Math.PI/2;n.cyl(i,d,1.6,p,.11,3.2,.11),n.box(i,d,3.1,p,.3,.95,.28);let g=f?-1:1;n.box(i,d,2.25,p+h*g*.02,.28,.5,.2),a.push({x:d,z:p,car:u,s:h,walk:h*g})}for(let[h,u]of[[-22,42.6],[12,42.6],[-12,42.6],[53,42.6],[-56,42.6],[15.2,8],[-15.2,8],[-27.5,-20],[27.5,-20]])n.cyl(4084560,h,.5,u,.46,.8,.46).cyl(i,h,.93,u,.5,.07,.5);for(let[h,u,f]of[[-18,42.9,Math.PI],[18,42.9,Math.PI],[-52,42.9,Math.PI],[-20.5,-20,Math.PI/2],[20.5,-20,-Math.PI/2]])n.at(h,.06,u),il(n,f);n.at(),n.at(Ft.x,.06,Ft.z);for(let h of[-2,2])n.box(i,h,1.25,-.55,.09,2.5,.09).box(i,h,1.25,.6,.09,2.5,.09);n.box(2572607,0,2.55,.05,4.6,.12,1.8),n.box(10470086,0,1.35,-.58,4,1.8,.03),il(n,0),n.cyl(i,3.4,1.4,.9,.07,2.8,.07).box(2060210,3.4,2.6,.9,.62,.62,.05).box(16777215,3.4,2.62,.93,.4,.26,.02),n.at();let l=h=>r(h).map(([u])=>[u,$e/2+.27]);for(let h of[-1,1])o(-68.8,68.8,l({z:h}),(u,f)=>n.box(13090734,u,.035,h*42.8,f,.06,4.1)),o(-40.7,40.7,l({x:h}),(u,f)=>n.box(13090734,h*66.9,.03,u,4,.06,f));return e.add(n.build()),{group:e,lamps:a}}function Fc(){return re(128,128,c=>{let t=c.createRadialGradient(64,64,0,64,64,64);t.addColorStop(0,"rgba(255,214,150,.9)"),t.addColorStop(.4,"rgba(255,196,120,.35)"),t.addColorStop(1,"rgba(255,180,90,0)"),c.fillStyle=t,c.fillRect(0,0,128,128)})}var oe=170,Zr=130,sl=-85,rl=-65,Kr=class{constructor(t){this.c=new Float32Array(oe*Zr).fill(1);let e=this.c;for(let n=0;n<Zr;n++)for(let i=0;i<oe;i++){let s=sl+i+.5,r=rl+n+.5,o=Math.abs(s),a=Math.abs(r),l=1,h=o<Je.x-.4&&a<Je.z-.4,u=a>57.6&&a<63&&o<69;!h&&!u&&(l=o<3&&a<58?1.2:0),l&&t.lawns.some(f=>Wr(s,r,f,.2))&&(l=9),Ut.some(f=>o>=0&&Math.abs(s-f.x)<Qa.x+.7&&Math.abs(r-f.z)<Qa.z+.6)&&(l=0),Math.hypot(s-Ln.x,r-Ln.z)<Ln.r+.7&&(l=0),t.field&&Wr(s,r,gt,.8)&&(l=0),t.play&&Wr(s,r,Et,.6)&&(l=l&&5),Math.abs(s-Ft.x)<2.4&&Math.abs(r-Ft.z)<.9&&(l=0);for(let f of t.ramps){let d=(s-f.x)*f.dx+(r-f.z)*f.dz,p=Math.abs((s-f.x)*f.dz+(r-f.z)*f.dx);d>-1&&d<f.len+1&&p<$e/2+.8&&(l=0)}t.solid.some(f=>Math.hypot(s-f.x,r-f.z)<f.r+.45)&&(l=0),e[n*oe+i]=l}}cell(t,e){let n=Math.floor(t-sl),i=Math.floor(e-rl);return n<0||i<0||n>=oe||i>=Zr?-1:i*oe+n}cost(t,e){let n=this.cell(t,e);return n<0?0:this.c[n]}free(t,e){if(this.cost(t,e))return[t,e];for(let n=1;n<14;n++)for(let i=0;i<16;i++){let s=t+Math.cos(i*Math.PI/8)*n,r=e+Math.sin(i*Math.PI/8)*n,o=this.cost(s,r);if(o&&o<4)return[s,r]}return null}clear(t,e,n,i,s){let r=Math.hypot(n-t,i-e),o=Math.ceil(r/.4);for(let a=0;a<=o;a++){let l=this.cost(t+(n-t)*a/o,e+(i-e)*a/o);if(!l||l>s)return!1}return!0}path(t,e,n,i){let s=this.free(t,e),r=this.free(n,i);if(!s||!r)return null;let o=this.cell(...s),a=this.cell(...r),l=new Map([[o,0]]),h=new Map,u=[[0,o]],f=a%oe,d=a/oe|0,p=T=>{u.push(T);let C=u.length-1;for(;C;){let S=C-1>>1;if(u[S][0]<=u[C][0])break;[u[S],u[C]]=[u[C],u[S]],C=S}},y=()=>{let T=u[0],C=u.pop();if(u.length){u[0]=C;let S=0;for(;;){let L=2*S+1;if(L>=u.length||(L+1<u.length&&u[L+1][0]<u[L][0]&&L++,u[S][0]<=u[L][0]))break;[u[L],u[S]]=[u[S],u[L]],S=L}}return T},g=new Set;for(;u.length;){let T=y()[1];if(T===a)break;if(g.has(T))continue;g.add(T);let C=T%oe,S=T/oe|0;for(let L=-1;L<=1;L++)for(let D=-1;D<=1;D++){if(!D&&!L)continue;let z=C+D,W=S+L;if(z<0||W<0||z>=oe||W>=Zr)continue;let q=W*oe+z;if(!this.c[q]||D&&L&&(!this.c[S*oe+z]||!this.c[W*oe+C]))continue;let Z=l.get(T)+Math.hypot(D,L)*this.c[q];Z<(l.get(q)??1e9)&&(l.set(q,Z),h.set(q,T),p([Z+Math.hypot(z-f,W-d),q]))}}if(!l.has(a))return null;let M=[];for(let T=a;T!=null;T=h.get(T))M.push([sl+T%oe+.5,rl+(T/oe|0)+.5]);M.reverse(),M[0]=s,M[M.length-1]=r;let A=[M[0]],R=0;for(;R<M.length-1;){let T=Math.min(M.length-1,R+40);for(;T>R+1&&!this.clear(...M[R],...M[T],Math.max(1.3,this.cost(...M[R])));)T--;A.push(M[T]),R=T}return A}};function Oc(c){let t=new Map,e=new Map,n=c.clone();return zc(c,n,function(i,s){t.set(s,i),e.set(i,s)}),n.traverse(function(i){if(!i.isSkinnedMesh)return;let s=i,r=t.get(i),o=r.skeleton.bones;s.skeleton=r.skeleton.clone(),s.bindMatrix.copy(r.bindMatrix),s.skeleton.bones=o.map(function(a){return e.get(a)}),s.bind(s.skeleton,s.bindMatrix)}),n}function zc(c,t,e){e(c,t);for(let n=0;n<c.children.length;n++)zc(c.children[n],t.children[n],e)}var Pt=Math.random,ol=c=>c[Math.floor(Pt()*c.length)],Jr=class{constructor(t,e){this.obj=new xt,this.fig=Oc(t.scene),this.obj.add(this.fig),this.info=e,this.child=!!e.child,this.mixer=new Is(this.fig),this.act={};for(let n of t.animations)this.act[n.name]=this.mixer.clipAction(n);this.x=0,this.z=0,this.y=0,this.yaw=0,this.v=0,this.cur=null,this.acc=0,this.far=0,e.tint&&this.fig.traverse(n=>{n.isSkinnedMesh&&(n.material=e.tint(n.material))}),this.fig.traverse(n=>{n.isSkinnedMesh&&(n.frustumCulled=!0,n.castShadow=!1,n.receiveShadow=!1)})}play(t,e=.28,n){let i=this.act[t]||this.act.Idle_Loop;return!i||i===this.cur||(i.reset(),i.enabled=!0,i.setEffectiveWeight(1),i.setLoop(n?zr:Br,1/0),i.clampWhenFinished=!!n,n||(i.time=Pt()*i.getClip().duration),i.play(),this.cur&&this.cur.crossFadeTo(i,e,!1),this.cur=i,this.name=t),i}gait(t,e){let n=this.info.speed;if(t<.12){this.play("Idle_Loop"),this.cur&&this.cur.setEffectiveTimeScale(1);return}let i=t>n.walk*2||this.name==="Jog_Fwd_Loop"&&t>n.walk*1.7,s=e?"Pram":i?"Jog_Fwd_Loop":"Walk_Loop",r=this.play(s);r&&r.setEffectiveTimeScale((i&&!e?.25:0)+(i&&!e?.75:1)*t/(i&&!e?n.run:n.walk))}turn(t,e,n=7){let i=t-this.yaw;i=Math.atan2(Math.sin(i),Math.cos(i)),this.yaw+=i*Math.min(1,e*n)}draw(t,e){this.obj.position.set(this.x,this.y,this.z),this.obj.rotation.y=this.yaw;let n=Math.hypot(e.x-this.x,e.y-this.y,e.z-this.z);this.acc+=t,this.far=n;let i=n<35?0:n<90?.033:n<170?.066:.13;this.acc>=i&&(this.mixer.update(this.acc),this.acc=0)}},$r=class{constructor(t){Object.assign(this,t),this.list=[],this.places=this.makePlaces()}makePlaces(){let t=[];for(let e of Ut)if(t.push({x:e.x,z:e.z+14.3,in:e.z-2.1,w:3,kind:"door"}),this.shops)for(let n of[-1,1])t.push({x:e.x+n*9,z:e.z+12.9,in:e.z+7.1,w:1.8,kind:"shop"});return t.push({x:Ft.x-3.4,z:Ft.z+.2,w:9,kind:"stop"},{x:66,z:60,w:1.2},{x:-66,z:60,w:1.2},{x:66,z:-60,w:1},{x:-66,z:-60,w:1},{x:0,z:32,w:1.5,kind:"stand"},{x:11,z:24,w:1,kind:"stand"},{x:-11,z:18,w:1,kind:"stand"},{x:66.5,z:0,w:1},{x:-66.5,z:4,w:1},{x:22,z:12,w:1},{x:-22,z:12,w:1}),t}add(t,e={}){t.o=e,t.vmax=t.info.speed.walk*(e.push?1.1:1.2+Pt()*.3);let n=ol(this.places),i=this.next(n);if(t.at=n,t.x=n.x,t.z=n.z,this.route(t,i),t.path){let s=Math.floor(Pt()*(t.path.length-1)),[r,o]=t.path[s],[a,l]=t.path[s+1],h=Pt(),u=r+(a-r)*h,f=o+(l-o)*h;(Math.abs(f)<Kt.z-6||Math.abs(f)>Kt.z+6)&&(t.x=u,t.z=f,t.k=s+1),t.yaw=Math.atan2(a-r,l-o)}return this.list.push(t),t}next(t){let e=this.places.filter(i=>i!==t&&(!t||Math.hypot(i.x-t.x,i.z-t.z)>12)),n=e.reduce((i,s)=>i+s.w,0)*Pt();for(let i of e)if((n-=i.w)<=0)return i;return e[0]}route(t,e){let n=e.kind==="door"||e.kind==="shop"?0:1.6;t.to=e,t.path=this.nav.path(t.x,t.z,e.x+(Pt()-.5)*n,e.z+(Pt()-.5)*n),t.k=1,t.wait=0,t.stuck=0}onZebra(t){return this.list.some(e=>Math.abs(e.x)<3.6&&Math.abs(e.z*t-Kt.z)<5.9&&!e.hidden)}update(t){let e=this.list,n=this.visitor();this.alight=Math.max(0,(this.alight||0)-t);for(let i of e){if(i.riding){let g=this.bus();i.wait-=t,i.wait<0&&g&&!this.alight&&(this.alight=.9,i.riding=i.hidden=!1,i.obj.visible=!0,i.x=g.x,i.z=g.z,i.out={x:i.x+.4-Pt(),z:Ft.z+.6},i.phase="off");continue}if(i.hidden){i.wait-=t,i.wait<0&&(i.hidden=!1,i.obj.visible=!0,i.phase="out",i.z=i.at.in,i.x=i.at.x-.36);continue}if(i.phase==="shop"){i.wait-=t,i.v*=.8,i.gait(i.v,i.o.push),i.turn(Math.PI,t,3),i.wait<0&&(i.phase="out");continue}if(i.phase==="out"||i.phase==="in"){let g=i.phase==="out"?i.at:i.to,M=i.phase==="out"?i.at.z:i.to.in,A=M-i.z,R=Math.sign(A),T=g.x+(i.phase==="out"?-.36:.36),C=this.rooms.doors.some(L=>!L.pass&&Math.abs(L.x-i.x)<1.2&&(L.z-i.z)*R>0&&(L.z-i.z)*R<.6),S=L=>L&&Math.abs(L.x-i.x)<.6&&(L.z-i.z)*R>0&&(L.z-i.z)*R<1;if(C||S(n)||e.some(L=>L!==i&&!L.hidden&&L.phase===i.phase&&S(L))){i.v*=Math.exp(-t*9),i.gait(i.v,i.o.push),i.y=this.rooms.y(i.x,i.z);continue}i.v=Math.min(i.vmax,i.v+t*2),i.x+=Math.max(-.6*t,Math.min(.6*t,T-i.x)),i.y=this.rooms.y(i.x,i.z),i.z+=R*Math.min(Math.abs(A),i.v*t),i.turn(R>0?0:Math.PI,t,9),i.gait(i.v,i.o.push),Math.abs(A)<.05&&(i.phase==="out"?(i.phase=null,this.route(i,this.next(i.at))):i.to.kind==="shop"?(i.at=i.to,i.phase="shop",i.wait=4+Pt()*9):(i.phase=null,i.at=i.to,i.hidden=!0,i.obj.visible=!1,i.wait=4+Pt()*14));continue}if(i.phase==="on"||i.phase==="off"){let g=i.out.x-i.x,M=i.out.z-i.z,A=Math.hypot(g,M);i.v=Math.min(i.vmax,i.v+t*2),i.x+=g/(A||1)*Math.min(A,i.v*t),i.z+=M/(A||1)*Math.min(A,i.v*t),i.turn(Math.atan2(g,M),t,9),i.gait(i.v,i.o.push),i.phase==="on"&&!this.bus()?(i.phase=null,i.z=Math.min(i.z,Ft.z+1.2),i.wait=2):A<.12&&(i.phase==="on"?(i.phase=null,i.hidden=i.riding=!0,i.obj.visible=!1,i.wait=20+Pt()*40):(i.phase=null,i.at=this.places.find(R=>R.kind==="stop"),this.route(i,this.next(i.at))));continue}if(i.waits>0){let g=this.bus();i.waits-=t,i.v*=.8,i.gait(i.v),i.turn(0,t,3),g&&g.left>2.6&&!i.o.push?(i.waits=0,i.phase="on",i.out={x:g.x,z:g.z}):i.waits<=0&&this.route(i,this.next(i.at));continue}if(i.wait>0){i.wait-=t,i.v*=.8,i.gait(i.v,i.o.push),i.wait<=0&&this.route(i,this.next(i.at));continue}if(!i.path){i.wait=1+Pt()*2;continue}let s=i.path[i.k];if(!s){i.at=i.to,i.to.kind==="door"||i.to.kind==="shop"?i.phase="in":i.to.kind==="stop"?i.waits=70+Pt()*50:i.wait=i.to.kind==="stand"?4+Pt()*9:.1;continue}let r=s[0]-i.x,o=s[1]-i.z,a=Math.hypot(r,o);if(a<.45){i.k++;continue}r/=a,o/=a;let l=i.vmax;if(Math.abs(i.x)<4)for(let g of[1,-1]){let M=i.z*g-Kt.z,A=o*g,R=this.lights.walk&&!this.busy(g);Math.abs(o)>.4&&(A>0&&M>-7.6&&M<-6.1||A<0&&M<7.6&&M>6.1)&&!(R&&this.lights.t<22)&&(l=0),Math.abs(M)<6.1&&(l=i.vmax*1.15)}let h=r,u=o,f=(g,M)=>{let A=i.x-g.x,R=i.z-g.z,T=Math.hypot(A,R);if(T>M||T<.001)return;let C=-(A*r+R*o)/T,S=((M-T)/M)**1.5;if(C>.2){let L=A*o-R*r>=0?1:-1;h+=o*L*S*1.5,u-=r*L*S*1.5,T<.75&&(l=Math.min(l,i.vmax*.35))}h+=A/T*S*.5,u+=R/T*S*.5};for(let g of e)g!==i&&!g.hidden&&f(g,i.o.push||g.o.push?2.1:1.5);n&&f(n,1.7),i.v+=(l-i.v)*Math.min(1,t*4);let d=Math.hypot(h,u)||1,p=h/d*i.v*t,y=u/d*i.v*t;this.nav.cost(i.x+p,i.z+y)||!this.nav.cost(i.x,i.z)?(i.x+=p,i.z+=y):this.nav.cost(i.x+r*i.v*t,i.z+o*i.v*t)?(i.x+=r*i.v*t,i.z+=o*i.v*t):(i.stuck+=t)>1.5&&this.route(i,i.to),i.v>.1&&i.turn(Math.atan2(h,u),t,5),i.gait(i.v,i.o.push)}}},jr=class{constructor(t,e){this.ball={m:e,x:0,z:0,y:.11,vx:0,vz:0,vy:0},this.p=t,this.pause=0;let n=t.length/2,i=[[.92,0],[.25,-.45],[.25,.45],[.5,0],[.1,0]];t.forEach((s,r)=>{let o=r%2?1:-1,a=i[Math.floor(r/2)];s.team=o,s.keeper=r<2&&n>1,s.home=[o*a[0]*(gt.hx-.9),a[1]*gt.hz],s.x=gt.x+s.home[0],s.z=gt.z+s.home[1],s.y=.11,s.cool=0})}kick(t,e,n,i,s){let r=this.ball,o=e-r.x,a=n-r.z,l=Math.hypot(o,a)||1;t.cool=.9,t.kicking=.42,t.play(t.act.Kick?"Kick":"Jog_Fwd_Loop",.1,!!t.act.Kick),t.act.Kick&&t.cur.setEffectiveTimeScale(1.5),t.yaw=Math.atan2(o,a),this.shot={t:.15,vx:o/l*i,vz:a/l*i,vy:s}}update(t){let e=this.ball,n=gt.hx-.7,i=gt.hz-.3;if(this.shot&&(this.shot.t-=t)<=0){let{vx:r,vz:o,vy:a}=this.shot;Object.assign(e,{vx:r,vz:o,vy:a}),this.shot=null}e.x+=e.vx*t,e.z+=e.vz*t,e.y+=e.vy*t,e.vy-=9.8*t,e.y<.11&&(e.y=.11,e.vy=Math.abs(e.vy)>1?-e.vy*.55:0);let s=Math.exp(-t*(e.y<.13?.75:.1));e.vx*=s,e.vz*=s,Math.abs(e.z)>i&&(e.z=Math.sign(e.z)*i,e.vz*=-.6),Math.abs(e.x)>n&&(Math.abs(e.z)<1.5&&e.y<2.1?(this.pause||(this.pause=2.2,this.goals=(this.goals||0)+1),e.vx*=.8,e.vz*=.8,Math.abs(e.x)>n+.8&&(e.x=Math.sign(e.x)*(n+.8),e.vx=0)):(e.x=Math.sign(e.x)*n,e.vx*=-.6)),this.pause&&(this.pause-=t)<=0&&(this.pause=0,Object.assign(e,{x:0,z:0,vx:0,vz:0,y:.9,vy:0})),e.m.position.set(gt.x+e.x,.11+e.y,gt.z+e.z),e.m.rotation.x+=e.vz*t*9,e.m.rotation.z-=e.vx*t*9;for(let r of[-1,1]){let o=this.p.filter(u=>u.team===r),a=o.filter(u=>!u.keeper),l=null,h=1e9;for(let u of a.length?a:o){let f=Math.hypot(u.x-gt.x-e.x,u.z-gt.z-e.z);f<h&&(h=f,l=u)}for(let u of o){let f=u.x-gt.x,d=u.z-gt.z,p,y,g=u.info.speed.run*.85;if(u.cool-=t,u.kicking>0){u.kicking-=t,u.v*=.9;continue}if(this.pause)p=u.home[0],y=u.home[1],g=u.info.speed.walk;else if(u.keeper){if(p=r*(n-.45),y=Math.max(-1.35,Math.min(1.35,e.z*.7+e.vz*.15)),g=2.6,Math.hypot(f-e.x,d-e.z)<.85&&e.y<2&&u.cool<0){this.kick(u,-r*2,(Pt()-.5)*9,7,2.8);continue}}else if(u===l){let S=Math.min(.7,h/5);if(p=e.x+e.vx*S+r*.25,y=e.z+e.vz*S,h<.75&&u.cool<0&&e.y<.7){if(Math.abs(-r*n-f)<8.5)this.kick(u,-r*(n+.5),(Pt()-.5)*3.4,10,1.2+Pt()*1.6);else{let D=ol(a);D!==u&&Pt()<.5?this.kick(u,D.x-gt.x-r*2,D.z-gt.z,6.5,.4):this.kick(u,f-r*4,d+(Pt()-.5)*3,4.6,0)}continue}}else p=u.home[0]-r*1.5+e.x*.55,y=u.home[1]*.8+e.z*.3,g*=.8;p=Math.max(-n,Math.min(n,p)),y=Math.max(-i,Math.min(i,y));let M=p-f,A=y-d,R=Math.hypot(M,A),T=R<.25?0:Math.min(g,R*2.2);for(let S of this.p)if(S!==u){let L=u.x-S.x,D=u.z-S.z,z=Math.hypot(L,D);z<.8&&z>.01&&(M+=L/z*(.8-z)*3,A+=D/z*(.8-z)*3)}u.v+=(T-u.v)*Math.min(1,t*5);let C=Math.hypot(M,A)||1;u.x+=M/C*u.v*t,u.z+=A/C*u.v*t,u.turn(u.v>.4&&!u.keeper?Math.atan2(M,A):Math.atan2(e.x-f,e.z-d),t,9),u.gait(u.v)}}}},Qr=class{constructor(t,e){this.k=t,this.sw=e,t.forEach((n,i)=>{n.y=.12,i<e.length&&i%2===0?(n.swing=e[i],n.play("Sitting_Idle_Loop")):(n.x=Et.x+(Pt()-.5)*14,n.z=Et.z+(Pt()-.5)*8,n.goal=null,n.wait=Pt()*2)}),this.spots=[[-3,-2.6],[-2,1],[-8,1.5],[3,.8],[8.5,1],[1,2.2],[-5,5.4],[8.5,-1.5],[2.6,5.2]]}update(t,e){this.sw.forEach((n,i)=>{let s=Math.sin(e*2+i*1.9)*.5;n.rotation.x=this.still?0:s});for(let n of this.k){if(n.swing){let h=n.swing.rotation.x;n.x=Et.x+n.swing.position.x,n.y=2.5-Math.cos(h)*1.95+.05*n.info.height-n.info.seat,n.z=Et.z+n.swing.position.z-Math.sin(h)*1.95,n.obj.rotation.x=0,n.yaw=0;continue}if(n.wait>0){n.wait-=t,n.v*=.85,n.gait(n.v);continue}n.goal||(n.goal=ol(this.spots));let i=Et.x+n.goal[0]-n.x,s=Et.z+n.goal[1]-n.z,r=Math.hypot(i,s);if(r<.4){n.goal=null,n.wait=Pt()<.4?1+Pt()*4:.01;continue}let o=i/r,a=s/r;for(let h of this.k)if(h!==n&&!h.swing){let u=n.x-h.x,f=n.z-h.z,d=Math.hypot(u,f);d<1.1&&d>.01&&(o+=u/d*(1.1-d)*1.6,a+=f/d*(1.1-d)*1.6)}let l=Math.hypot(o,a)||1;n.v+=(n.info.speed.run*.62-n.v)*Math.min(1,t*3),n.x+=o/l*n.v*t,n.z+=a/l*n.v*t,n.turn(Math.atan2(o,a),t,7),n.gait(n.v)}}};var to=class{constructor(t){Object.assign(this,t),this.on=!1,this.keys=new Set,this.joy=[0,0],this.yaw=0,this.pitch=0,this.x=0,this.z=0,this.bob=0,this.v=0,this.bind()}bind(){let t=window,e={KeyW:"f",ArrowUp:"f",KeyS:"b",ArrowDown:"b",KeyA:"l",ArrowLeft:"l",KeyD:"r",ArrowRight:"r",ShiftLeft:"run"};this.off=[];let n=(r,o,a,l)=>{r.addEventListener(o,a,l),this.off.push(()=>r.removeEventListener(o,a,l))};n(t,"keydown",r=>{if(this.on){if(r.code==="Escape"){r.stopImmediatePropagation(),this.stop();return}e[r.code]&&(r.preventDefault(),r.stopImmediatePropagation(),this.keys.add(e[r.code])),r.code==="KeyE"&&this.door&&this.enter(this.door)}},!0),n(t,"keyup",r=>{this.on&&e[r.code]&&this.keys.delete(e[r.code])},!0),n(t,"blur",()=>this.keys.clear());let i=null;for(let r of["pointerdown","pointermove","pointerup","pointercancel","wheel","click"])n(this.canvas.parentNode||document,r,o=>{if(!(!this.on||o.target!==this.canvas)){if(o.stopPropagation(),r==="wheel"){o.preventDefault();return}if(r==="pointerdown")i={id:o.pointerId,x:o.clientX,y:o.clientY},this.canvas.setPointerCapture?.(o.pointerId);else if(r==="pointermove"&&i&&i.id===o.pointerId){let a=o.pointerType==="touch"?.0052:.0036;this.yaw+=(o.clientX-i.x)*a,this.pitch=Math.max(-1.1,Math.min(1.1,this.pitch+(o.clientY-i.y)*a)),i.x=o.clientX,i.y=o.clientY}else r!=="pointermove"&&(i=null)}},{capture:!0,passive:!1});let s=this.pad;if(s){let r=s.firstElementChild,o=44,a=null,l=u=>{let f=s.getBoundingClientRect(),d=u.clientX-f.left-f.width/2,p=u.clientY-f.top-f.height/2,y=Math.hypot(d,p),g=y>o?o/y:1;d*=g,p*=g,r.style.transform=`translate(${d}px,${p}px)`,this.joy=[d/o,-p/o]},h=()=>{a=null,this.joy=[0,0],r.style.transform=""};n(s,"pointerdown",u=>{a=u.pointerId,s.setPointerCapture(a),l(u),u.preventDefault()}),n(s,"pointermove",u=>{u.pointerId===a&&l(u)}),n(s,"pointerup",h),n(s,"pointercancel",h)}}start(t,e,n){this.on=!0,this.x=t,this.z=e,this.yaw=n,this.pitch=0,this.v=0,this.floor=0,this.keys.clear(),this.saved={p:this.camera.position.clone(),near:this.camera.near,fov:this.camera.fov},this.camera.near=.12,this.camera.fov=innerWidth<innerHeight?72:60,this.camera.updateProjectionMatrix(),this.onchange(!0)}stop(){this.on&&(this.on=!1,this.keys.clear(),this.camera.near=this.saved.near,this.camera.fov=this.saved.fov,this.camera.updateProjectionMatrix(),this.onchange(!1))}hit(t,e,n=.34){if(Math.abs(t)>92||Math.abs(e)>66||this.rooms.free(t,e,n)===!1||Math.hypot(t-Ln.x,e-Ln.z)<Ln.r+n)return!0;for(let s of this.circles)if(Math.hypot(t-s.x,e-s.z)<s.r+n)return!0;for(let s of this.boxes)if(Math.abs(t-s.x)<s.hx+n&&Math.abs(e-s.z)<s.hz+n)return!0;for(let s of this.cars()){let r=t-s.obj.position.x,o=e-s.obj.position.z,a=Math.sin(s.yaw||0),l=Math.cos(s.yaw||0);if(s.obj.visible&&Math.abs(r*a+o*l)<s.length/2+n&&Math.abs(r*l-o*a)<(s.half||1)+n)return!0}return!1}update(t){let e=this.keys,n=(e.has("f")?1:0)-(e.has("b")?1:0)+this.joy[1],i=(e.has("r")?1:0)-(e.has("l")?1:0)+this.joy[0],s=Math.hypot(n,i);s>1&&(n/=s,i/=s);let r=Math.min(1,s)*(e.has("run")?3.4:1.75);this.v+=(r-this.v)*Math.min(1,t*9),s>.05&&(this.f=n/(s>1?1:s),this.r=i/(s>1?1:s));let o=Math.sin(this.yaw),a=Math.cos(this.yaw),l=((this.f||0)*o-(this.r||0)*a)*this.v*t,h=((this.f||0)*a+(this.r||0)*o)*this.v*t,u=this.hit(this.x,this.z);(u||!this.hit(this.x+l,this.z))&&(this.x+=l),(u||!this.hit(this.x,this.z+h))&&(this.z+=h),this.bob+=this.v*t*4.3,this.floor=(this.floor||0)+(this.rooms.y(this.x,this.z)-(this.floor||0))*Math.min(1,t*10);let f=this.floor+1.65+(this.still?0:Math.sin(this.bob)*.018*Math.min(1,this.v)),d=Math.cos(this.pitch);this.camera.position.set(this.x,f,this.z),this.camera.lookAt(this.x+o*d,f-Math.sin(this.pitch),this.z+a*d);let p=this.rooms.exitAt(this.x,this.z),y=p?p.block+1+p.kind:null;this.exit=p,y!==this.door&&(this.door=y,this.ondoor(p))}dispose(){this.off.forEach(t=>t())}};var Us=new I;function Ce(c,t,e,n,i,s){let r=2*Math.PI*i/4,o=Math.max(s-2*i,0),a=Math.PI/4;Us.copy(t),Us[n]=0,Us.normalize();let l=.5*r/(r+o),h=1-Us.angleTo(c)/a;return Math.sign(Us[e])===1?h*l:o/(r+o)+l+l*(1-h)}var eo=class c extends Ae{constructor(t=1,e=1,n=1,i=2,s=.1){let r=i*2+1;if(s=Math.min(t/2,e/2,n/2,s),super(1,1,1,r,r,r),this.type="RoundedBoxGeometry",this.parameters={width:t,height:e,depth:n,segments:i,radius:s},r===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let a=new I,l=new I,h=new I(t,e,n).divideScalar(2).subScalar(s),u=this.attributes.position.array,f=this.attributes.normal.array,d=this.attributes.uv.array,p=u.length/6,y=new I,g=.5/r;for(let M=0,A=0;M<u.length;M+=3,A+=2)switch(a.fromArray(u,M),l.copy(a),l.x-=Math.sign(l.x)*g,l.y-=Math.sign(l.y)*g,l.z-=Math.sign(l.z)*g,l.normalize(),u[M+0]=h.x*Math.sign(a.x)+l.x*s,u[M+1]=h.y*Math.sign(a.y)+l.y*s,u[M+2]=h.z*Math.sign(a.z)+l.z*s,f[M+0]=l.x,f[M+1]=l.y,f[M+2]=l.z,Math.floor(M/p)){case 0:y.set(1,0,0),d[A+0]=Ce(y,l,"z","y",s,n),d[A+1]=1-Ce(y,l,"y","z",s,e);break;case 1:y.set(-1,0,0),d[A+0]=1-Ce(y,l,"z","y",s,n),d[A+1]=1-Ce(y,l,"y","z",s,e);break;case 2:y.set(0,1,0),d[A+0]=1-Ce(y,l,"x","z",s,t),d[A+1]=Ce(y,l,"z","x",s,n);break;case 3:y.set(0,-1,0),d[A+0]=1-Ce(y,l,"x","z",s,t),d[A+1]=1-Ce(y,l,"z","x",s,n);break;case 4:y.set(0,0,1),d[A+0]=1-Ce(y,l,"x","y",s,t),d[A+1]=1-Ce(y,l,"y","x",s,e);break;case 5:y.set(0,0,-1),d[A+0]=Ce(y,l,"x","y",s,t),d[A+1]=1-Ce(y,l,"y","x",s,e);break}}static fromJSON(t){return new c(t.width,t.height,t.depth,t.segments,t.radius)}};var ve=2.7,cp=2.52,hp=.1,pn=2.1,al=(c,t)=>(c.plans.THICK[t]||.12)*(t==="outer"?.7:1)/2,ll=null,je=(c,t,e,n)=>{let i=document.createElement("canvas");i.width=c,i.height=t,e(i.getContext("2d"),c,t);let s=new Qn(i);return s.colorSpace=Nt,s.wrapS=s.wrapT=cn,s.anisotropy=4,n&&s.repeat.set(1/n,1/n),s},hl=7,Jt=()=>(hl=hl*16807%2147483647)/2147483647;function up(){if(ll)return ll;hl=7;let c=je(512,512,(g,M,A)=>{for(let R=0;R<8;R++)for(let T=-1;T<3;T++){let C=T*256+R*97%256,S=R*64,L=Jt()*26-13;g.fillStyle=`rgb(${188+L},${148+L},${104+L*.8})`,g.fillRect(C,S,255,63),g.strokeStyle="rgba(96,62,32,.13)",g.lineWidth=1;for(let D=0;D<7;D++){let z=S+6+D*8+Jt()*4;g.beginPath(),g.moveTo(C+3,z),g.bezierCurveTo(C+80,z+Jt()*6-3,C+170,z+Jt()*6-3,C+252,z),g.stroke()}g.fillStyle="rgba(70,44,22,.42)",g.fillRect(C,S+63,256,1),g.fillRect(C+255,S,1,64)}});c.repeat.set(1/2.4,1/1.6);let t=(g,M,A,R,T)=>je(256,256,(C,S,L)=>{let D=S/A;for(let z=0;z<A;z++)for(let W=0;W<A;W++){let q=(Jt()-.5)*T;C.fillStyle=`rgb(${g.map(Z=>Math.max(0,Math.min(255,Z+q))).join()})`,C.fillRect(z*D,W*D,D,D)}C.strokeStyle=M,C.lineWidth=3;for(let z=0;z<=A;z++)C.beginPath(),C.moveTo(z*D,0),C.lineTo(z*D,L),C.moveTo(0,z*D),C.lineTo(S,z*D),C.stroke()},R),e=je(256,256,(g,M,A)=>{g.fillStyle="#f6f3ee",g.fillRect(0,0,M,A);for(let R=0;R<2600;R++)g.fillStyle=`rgba(${Jt()>.5?"255,255,255":"120,104,84"},${.015+Jt()*.03})`,g.fillRect(Jt()*M,Jt()*A,1+Jt()*2,1+Jt())},1.6),n=je(128,128,(g,M,A)=>{g.fillStyle="#fff",g.fillRect(0,0,M,A);for(let R=0;R<M;R+=4)for(let T=0;T<A;T+=4)g.fillStyle=`rgba(0,0,0,${(R+T)/4%2?.07:.015+Jt()*.03})`,g.fillRect(R,T,4,4)}),i=je(256,256,(g,M,A)=>{g.fillStyle="#fff",g.fillRect(0,0,M,A);for(let R=0;R<90;R++){let T=Jt()*A;g.strokeStyle=`rgba(60,34,14,${.04+Jt()*.1})`,g.lineWidth=.6+Jt()*1.6,g.beginPath(),g.moveTo(0,T),g.bezierCurveTo(M/3,T+Jt()*8-4,M*2/3,T+Jt()*8-4,M,T),g.stroke()}}),s=je(256,256,(g,M,A)=>{g.fillStyle="#fff",g.fillRect(0,0,M,A),g.strokeStyle="rgba(0,0,0,.28)",g.lineWidth=3,g.strokeRect(12,12,M-24,A-24),g.lineWidth=1.5,g.strokeRect(20,20,M-40,A-40),g.strokeStyle="rgba(0,0,0,.15)";for(let R=0;R<6;R++)for(let T=0;T<6;T++){let C=46+R*33,S=46+T*33;g.beginPath(),g.moveTo(C,S-11),g.lineTo(C+11,S),g.lineTo(C,S+11),g.lineTo(C-11,S),g.closePath(),g.stroke()}}),r=[["#e8ddcb","#b4603f","#2e4d4a","#d9a35b"],["#dfe5e6","#37536b","#c98b5a","#8fa9a2"]].map(([g,M,A,R])=>je(256,192,(C,S,L)=>{C.fillStyle=g,C.fillRect(0,0,S,L),C.fillStyle=R,C.beginPath(),C.arc(S*.66,L*.36,26,0,7),C.fill(),C.fillStyle=A,C.beginPath(),C.moveTo(0,L*.75),C.quadraticCurveTo(S*.3,L*.35,S*.62,L*.72),C.quadraticCurveTo(S*.85,L*.5,S,L*.66),C.lineTo(S,L),C.lineTo(0,L),C.fill(),C.fillStyle=M,C.beginPath(),C.moveTo(0,L*.9),C.quadraticCurveTo(S*.45,L*.6,S,L*.92),C.lineTo(S,L),C.lineTo(0,L),C.fill()})),o=je(64,128,(g,M,A)=>{let R=g.createLinearGradient(0,0,M,A);R.addColorStop(0,"#c9d4d6"),R.addColorStop(.45,"#9fb0b4"),R.addColorStop(.55,"#dbe4e5"),R.addColorStop(1,"#8ea0a5"),g.fillStyle=R,g.fillRect(0,0,M,A)}),a=je(64,64,g=>{let M=g.createRadialGradient(32,32,6,32,32,32);M.addColorStop(0,"rgba(30,20,10,.5)"),M.addColorStop(.55,"rgba(30,20,10,.3)"),M.addColorStop(1,"rgba(30,20,10,0)"),g.fillStyle=M,g.fillRect(0,0,64,64)}),l=je(4,64,(g,M,A)=>{let R=g.createLinearGradient(0,A,0,0);R.addColorStop(0,"rgba(46,32,18,.3)"),R.addColorStop(.35,"rgba(46,32,18,.11)"),R.addColorStop(1,"rgba(46,32,18,0)"),g.fillStyle=R,g.fillRect(0,0,M,A)}),h=g=>new ze(Object.assign({roughness:.85,metalness:0},g)),u=g=>new At(g),f=new Zt(1,1,36,1);{let g=f.attributes.position;for(let M=0;M<g.count;M++)g.setZ(M,Math.sin((g.getX(M)+.5)*Math.PI*12)*.5);f.computeVertexNormals()}let d={parquet:h({map:c,roughness:.5}),wet:h({map:t([218,217,211],"#b9b5ab",2,1.2,7),roughness:.3}),deck:h({map:t([196,184,166],"#9d9484",4,1.2,10),roughness:.8}),wall:h({map:e,roughness:.95}),facade:h({color:"#d9d2c4",roughness:.9}),bathWall:h({map:t([232,235,233],"#c3cac8",2,.8,5),roughness:.6}),splash:h({map:t([214,224,221],"#f2f2ee",4,.5,12),roughness:.25}),ceiling:h({color:"#f4f1ea",roughness:.97}),glass:h({color:"#b9d2dc",roughness:.05,transparent:!0,opacity:.12,depthWrite:!1}),frosted:h({color:"#e9f1f2",roughness:.6,transparent:!0,opacity:.72,depthWrite:!1}),edge:u({map:l,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),matte:h({roughness:.82}),satin:h({roughness:.42}),gloss:h({roughness:.14}),metal:h({roughness:.32,metalness:.35}),fabric:h({map:n,roughness:1}),wood:h({map:i,roughness:.55}),drape:h({map:n,roughness:1,side:Ps}),pane:h({roughness:.05,transparent:!0,opacity:.2,depthWrite:!1}),rug:h({map:s,roughness:1}),mirror:u({map:o}),glow:u({}),blob:u({map:a,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),art0:h({map:r[0],roughness:.9}),art1:h({map:r[1],roughness:.9})},p=new Zt(1,1);p.rotateX(-Math.PI/2);let y={box:new Ae(1,1,1),soft:new eo(1,1,1,2,.14),cyl:new In(.5,.5,1,18),cone:new In(.34,.5,1,18),ball:new We(.5,14,10),drape:f,flat:p,pic:new Zt(1,1)};return ll={mats:d,geos:y}}var ul=class{constructor(){this.by={}}quad(t,e,n,i,s,r){var f;let o=(f=this.by)[t]||(f[t]={p:[],n:[],u:[],i:[]}),a=o.p.length/3,l=new I().subVectors(n,e),h=new I().subVectors(s,e),u=l.cross(h).normalize();for(let[d,p]of[e,n,i,s].entries())o.p.push(p.x,p.y,p.z),o.n.push(u.x,u.y,u.z),o.u.push(r[d][0],r[d][1]);o.i.push(a,a+1,a+2,a,a+2,a+3)}face(t,e,n,i,s,r,o,a,l){if(o-r<.005)return;let h=Math.hypot(i-e,s-n);if(h<.01)return;let u=(y,g,M)=>new I(y+a.x*l,g,M+a.z*l),f=(s-n)*a.x-(i-e)*a.z>0,d=f?[i,s]:[e,n],p=f?[e,n]:[i,s];this.quad(t,u(d[0],r,d[1]),u(p[0],r,p[1]),u(p[0],o,p[1]),u(d[0],o,d[1]),[[0,r],[h,r],[h,o],[0,o]])}build(t,e,n){for(let i in this.by){let s=this.by[i],r=new Vt;r.setAttribute("position",new Tt(s.p,3)),r.setAttribute("normal",new Tt(s.n,3)),r.setAttribute("uv",new Tt(s.u,2)),r.setIndex(s.i);let o=new Ct(r,t[i]);o.name=i,o.receiveShadow=i!=="edge"&&i!=="glass",o.castShadow=n(i),i==="edge"&&(o.renderOrder=1),(i==="glass"||i==="frosted")&&(o.renderOrder=3),e.add(o)}}},N={white:"#f3f1ec",cream:"#e9e2d4",oak:"#c79a68",walnut:"#8a5f3d",dark:"#2c2d30",steel:"#c4c8ca",top:"#4a4743",sand:"#cdbda4",clay:"#b9785a",sage:"#93a393",sea:"#4f6b78",linen:"#ddd4c4",leaf:"#4f7d45",leaf2:"#6c9a56",pot:"#b98d6b",green:"#2f5d57"},Rt=class{constructor(t,e,n){this.o=t,this.w=e,this.d=n,this.parts=[]}add(t,e,n,i,s,r,o,a,l,h=0,u=0,f=0){return this.parts.push({mat:t,geo:e,color:n,w:i,h:s,d:r,x:o,y:a,z:l,rx:h,ry:u,rz:f}),this}box(t,e,n,i,s,r,o,a,l="box"){return this.add(t,l,e,n,i,s,r,o+i/2,a)}cyl(t,e,n,i,s,r,o){return this.add(t,"cyl",e,n*2,i,n*2,s,r+i/2,o)}plant(t,e,n=1,i=0){this.add("matte","cone",N.pot,.34*n,.32*n,.34*n,t,i+.16*n,e,Math.PI);for(let s=0;s<13;s++){let r=s*2.4,o=(.07+s%4*.045)*n,a=(.5+s%5*.15)*n;this.add("matte","ball",s%3?N.leaf:N.leaf2,.13*n,.42*n,.035*n,t+Math.sin(r)*o,i+a,e+Math.cos(r)*o,.5*Math.cos(r),r,-.35*Math.sin(r))}return this}lamp(t,e,n){return this.cyl("metal",N.steel,.07,.02,t,e,n).cyl("metal",N.steel,.012,.2,t,e,n).add("glow","cone","#ffe6bd",.2,.17,.2,t,e+.27,n)}books(t,e,n,i){let s=[N.sea,N.clay,N.linen,N.sage,N.walnut,N.white];for(let r=t,o=0;r<e-.03;o++){let a=.022+o%3*.009;this.box("matte",s[o*5%6],a,.17+o%4*.018,.14,r+a/2,n,i),r+=a+.003}return this}},ht={sofa(c){let t=new Rt("sofa",c,.95),e=c>1.9?3:2,n=(c-.36)/e;t.box("fabric",N.sea,c,.3,.9,0,.1,.47,"soft").box("fabric",N.sea,c,.55,.24,0,.28,.14,"soft");for(let i of[-1,1])t.box("fabric",N.sea,.2,.5,.9,i*(c/2-.1),.12,.47,"soft");for(let i=0;i<e;i++){let s=-c/2+.18+n*(i+.5);t.box("fabric","#5f7c89",n-.02,.16,.64,s,.36,.57,"soft").add("fabric","soft","#5f7c89",n-.03,.4,.16,s,.68,.29,-.16)}t.add("fabric","soft",N.linen,.42,.4,.13,-c/2+.42,.7,.44,-.3,0,.08).add("fabric","soft",N.clay,.4,.38,.13,c/2-.42,.69,.44,-.3,0,-.1);for(let i of[-1,1])for(let s of[.12,.82])t.cyl("wood",N.walnut,.025,.11,i*(c/2-.12),0,s);return t},tv(c){let t=new Rt("tv",c,.42);t.box("wood",N.walnut,c,.38,.4,0,.1,.2).box("matte",N.dark,c-.1,.1,.32,0,0,.18);let e=c>1.5?3:2;for(let i=0;i<e;i++)t.box("satin",N.cream,c/e-.03,.31,.018,-c/2+c/e*(i+.5),.135,.405);let n=Math.min(1.35,c-.1);return t.box("satin","#15171a",n,n*.56,.04,0,.66,.09).box("matte",N.dark,.3,.02,.2,0,.48,.14).box("matte",N.dark,.05,.18,.04,0,.49,.09),t.plant(-c/2+.14,.2,.38,.48),t},coffee(){let c=new Rt("coffee",1.9,1.35);c.low=!0,c.box("rug","#d9c3a5",1.9,.012,1.35,0,.002,.675).box("wood",N.oak,.95,.045,.55,0,.36,.675).box("wood",N.oak,.85,.025,.46,0,.14,.675);for(let t of[-1,1])for(let e of[-1,1])c.box("metal",N.dark,.03,.36,.03,t*.43,0,.675+e*.23);return c.books(-.3,-.18,.405,.67).cyl("gloss",N.white,.05,.12,.22,.405,.66),c},shelf(c){let t=new Rt("shelf",c,.34);t.tall=!0;for(let e of[-1,1])t.box("wood",N.oak,.03,1.95,.32,e*(c/2-.015),0,.16);t.box("wood",N.oak,c-.04,1.93,.012,0,0,.008);for(let e=0;e<6;e++){let n=.06+e*.372;t.box("wood",N.oak,c-.05,.025,.31,0,n,.16),e<5&&(t.books(-c/2+.05+e%2*.16,-c/2+.05+e%2*.16+c*.42,n+.025,.15),e%2?t.cyl("gloss",N.clay,.05,.14,c/2-.14,n+.025,.16):t.box("fabric",N.linen,.2,.16,.2,c/2-.16,n+.025,.16))}return t},plant(){return new Rt("plant",.5,.5).plant(0,.25,1.15)},floorlamp(){return new Rt("floor lamp",.4,.4).cyl("metal",N.dark,.14,.025,0,0,.2).cyl("metal",N.dark,.012,1.45,0,.02,.2).add("glow","cone","#ffe6bd",.36,.28,.36,0,1.56,.2)},armchair(){let c=new Rt("armchair",.8,.8);c.box("fabric",N.clay,.78,.3,.74,0,.12,.4,"soft").box("fabric",N.clay,.76,.5,.2,0,.34,.12,"soft");for(let t of[-1,1]){c.box("fabric",N.clay,.15,.42,.72,t*.32,.16,.4,"soft");for(let e of[.12,.68])c.cyl("wood",N.walnut,.02,.13,t*.3,0,e)}return c},bed(c,t){let e=new Rt("bed",t,2.12),n=t>c+.3;e.box("fabric",N.sand,c+.12,1.02,.09,0,0,.045,"soft").box("wood",N.walnut,c+.06,.2,2.02,0,.08,1.09).box("fabric",N.white,c,.2,1.96,0,.27,1.08,"soft").box("fabric",N.sage,c+.05,.13,1.38,0,.38,1.4,"soft").box("fabric",N.linen,c+.06,.135,.36,0,.385,.86,"soft");let i=c>1.2?2:1;for(let s=0;s<i;s++){let r=i>1?(s-.5)*c*.5:0;e.add("fabric","soft",N.white,Math.min(.66,c*.46),.15,.44,r,.55,.36,.22).add("fabric","soft",N.clay,.38,.13,.34,r,.62,.52,.75)}for(let s of[-1,1])for(let r of[.2,1.98])e.box("wood",N.walnut,.06,.09,.06,s*(c/2-.08),0,r);if(n)for(let s of[-1,1]){let r=s*(c/2+.06+(t-c-.12)/4),o=Math.min(.44,(t-c-.14)/2);e.box("wood",N.walnut,o,.36,.38,r,.1,.2).box("satin",N.cream,o-.05,.13,.012,r,.29,.395).box("satin",N.cream,o-.05,.13,.012,r,.13,.395).lamp(r,.46,.18);for(let a of[-1,1])for(let l of[.05,.35])e.box("wood",N.walnut,.03,.1,.03,r+a*(o/2-.03),0,l)}return e},wardrobe(c,t){let e=new Rt(t?"closet":"wardrobe",c,.62);e.tall=!0,e.box("matte",N.dark,c-.04,.08,.54,0,0,.28).box("wood",t?N.oak:N.cream,c,2.32,.58,0,.08,.29);let n=Math.max(2,Math.round(c/.6)),i=c/n;for(let s=0;s<n;s++){let r=-c/2+i*(s+.5);t&&s===n>>1?e.box("mirror","#ffffff",i-.03,2.24,.012,r,.12,.588):(e.box("satin",t?N.cream:"#f0ebe0",i-.012,2.28,.022,r,.1,.59),t||e.box("metal",N.steel,.014,.34,.02,r+(s%2?-1:1)*(i/2-.05),1,.608))}if(t)for(let s of[.08,2.385])e.box("metal",N.steel,c,.022,.05,0,s,.59);return e},desk(c){let t=new Rt("desk",c,1);t.box("wood",N.oak,c,.035,.56,0,.72,.28);for(let e of[-1,1])for(let n of[.06,.5])t.box("metal",N.dark,.035,.72,.035,e*(c/2-.05),0,n);return t.box("satin","#17191c",.52,.32,.02,0,.85,.14).box("metal",N.steel,.16,.1,.1,0,.755,.14).lamp(c/2-.14,.755,.14),Fs(t,0,.72,Math.PI),t},kitchen([c,t]){let e=new Rt("kitchen",c,.64),n=c>=2.2?.62:0;e.tall=!0;let i=-c/2;n&&e.box("metal","#d4d7d8",n-.03,1.96,.6,i+n/2,.04,.31).box("matte",N.dark,n-.06,.04,.5,i+n/2,0,.28).box("matte","#8f9496",n-.03,.012,.004,i+n/2,.72,.612).box("metal",N.steel,.022,.5,.03,i+n-.08,.86,.625).box("metal",N.steel,.022,.3,.03,i+n-.08,.36,.625);let s=c-n,r=Math.max(2,Math.round(s/.6)),o=s/r,a=f=>i+n+o*(f+.5),l=i+n+s/2;e.box("matte",N.dark,s,.1,.5,l,0,.25).box("satin",N.white,s,.76,.56,l,.1,.28).box("satin",N.top,s+.005,.04,.62,l,.86,.31);let h=r-1,u=0;for(let f=0;f<r;f++){let d=a(f);if(f===h){e.box("satin","#1b1c1f",o-.02,.58,.02,d,.2,.575).box("gloss","#2f3236",o-.12,.34,.006,d,.28,.588).box("metal",N.steel,o-.1,.02,.03,d,.69,.6).box("gloss","#131416",o-.06,.012,.5,d,.9,.3);for(let p of[-.12,.12])for(let y of[.18,.42])e.cyl("matte","#3a3d42",.075,.004,d+p,.912,y)}else{let p=f===1&&r>2?3:1;for(let y=0;y<p;y++)e.box("satin",N.sage,o-.012,.74/p-.012,.02,d,.11+.74/p*y,.575).box("metal",N.steel,.16,.014,.022,d,.11+.74/p*(y+1)-.06,.592);f===u&&e.box("metal","#aeb3b6",o-.14,.012,.4,d,.897,.31).box("metal","#7f8588",o-.22,.014,.3,d,.897,.33).cyl("metal",N.steel,.016,.26,d,.9,.1).add("metal","cyl",N.steel,.026,.18,.026,d,1.15,.18,Math.PI/2)}}for(let f=0;f<r-1;f++)e.box("satin",N.white,o,.72,.33,a(f),1.46,.165).box("satin","#f6f4ef",o-.012,.7,.018,a(f),1.47,.338).box("metal",N.steel,.12,.012,.018,a(f),1.5,.352);if(e.box("glow","#fff1d6",s-o-.1,.012,.03,l-o/2,1.448,.24),e.box("metal",N.steel,o-.06,.07,.46,a(h),1.6,.24).box("metal",N.steel,.26,.75,.24,a(h),1.67,.14).cyl("gloss","#a8442f",.1,.12,a(h)+.12,.916,.2),e.splash=[i+n,c/2],t){for(let f of e.parts)f.x=-f.x;e.splash=[-c/2,-i-n]}return e.fridge=t?c/2:-c/2,e},table(c,t){let e=t||.85,n=new Rt("table",c>2?e:.8,c>2?1.85:1.8),i=n.d/2;n.box("wood",N.oak,n.w,.035,.8,0,.72,i);for(let r of[-1,1])for(let o of[-1,1])n.box("wood",N.oak,.045,.72,.045,r*(n.w/2-.06),0,i+o*.34);let s=c>2&&n.w>1.1?[-n.w/4,n.w/4]:[0];for(let r of s)Fs(n,r,i-.6,0),Fs(n,r,i+.6,Math.PI);return n.cyl("gloss",N.white,.045,.16,0,.755,i).plant(0,i,.3,.8),n},tub(c){let t=new Rt("tub",c,.75);return t.box("gloss",N.white,c,.56,.74,0,0,.375).box("gloss","#dfe7e8",c-.16,.008,.56,0,.557,.385,"box").box("gloss","#cfe0e3",c-.3,.006,.44,0,.564,.385),t.cyl("metal",N.steel,.014,1.35,-c/2+.16,.62,.05).add("metal","cyl",N.steel,.18,.02,.18,-c/2+.16,1.98,.16).box("metal",N.steel,.03,.03,.14,-c/2+.16,.7,.09),t.box("pane","#cfe6ea",c*.5,1.4,.012,-c/4,.56,.72).box("metal",N.steel,.02,1.4,.02,0,.56,.72),t},shower(c=.9){let t=new Rt("shower",c,.9);t.box("gloss",N.white,c,.07,.9,0,0,.45).cyl("metal",N.steel,.04,.006,0,.07,.45).box("pane","#cfe6ea",c,1.95,.012,0,.07,.885).box("pane","#cfe6ea",.012,1.95,.88,c/2-.01,.07,.45);for(let e of[.01-c/2,c/2-.01])t.box("metal",N.steel,.02,1.97,.02,e,.07,.885);return t.box("metal",N.steel,c,.022,.022,0,2.02,.885).cyl("metal",N.steel,.014,1.2,0,.95,.05).add("metal","cyl",N.steel,.2,.02,.2,0,2.1,.2).box("metal",N.steel,.025,.025,.2,0,2.12,.12),t},sink(c){let t=new Rt("sink",c,.48);return t.box("matte",N.dark,c-.06,.08,.38,0,0,.2).box("wood",N.oak,c,.68,.45,0,.08,.225).box("satin",N.cream,c/2-.015,.58,.016,-c/4,.13,.456).box("satin",N.cream,c/2-.015,.58,.016,c/4,.13,.456).box("gloss",N.white,c,.1,.47,0,.76,.235,"soft").add("gloss","ball","#dfe7e8",c*.6,.05,.3,0,.855,.26).cyl("metal",N.steel,.014,.16,0,.85,.07).add("metal","cyl",N.steel,.022,.12,.022,0,1,.12,Math.PI/2),t.box("satin",N.white,c,.7,.13,0,1.2,.065).box("mirror","#ffffff",c-.04,.64,.006,0,1.23,.134).box("glow","#fff4df",c*.7,.025,.05,0,1.92,.12),t},toilet(){let c=new Rt("toilet",.42,.66);return c.box("gloss",N.white,.38,.4,.17,0,.42,.095,"soft").add("gloss","cone",N.white,.34,.4,.4,0,.2,.38,Math.PI).add("gloss","ball",N.white,.39,.13,.52,0,.4,.39).add("satin","cyl","#ece9e2",.37,.03,.48,0,.455,.4).box("metal",N.steel,.07,.012,.04,0,.82,.095),c},washer(){let c=new Rt("washer",.62,.6);return c.box("satin",N.white,.6,.85,.56,0,0,.29).add("metal","cyl","#9aa0a3",.36,.02,.36,0,.42,.572,Math.PI/2).add("gloss","cyl","#3a444a",.28,.02,.28,0,.42,.58,Math.PI/2).box("satin","#d9dcdc",.56,.1,.01,0,.73,.573),c},bench(c){let t=new Rt("bench",c,.38);t.box("wood",N.walnut,c,.04,.36,0,.12,.18).box("wood",N.walnut,c,.04,.36,0,.38,.18).box("fabric",N.clay,c-.04,.07,.34,0,.42,.18,"soft");for(let e of[-1,1])t.box("wood",N.walnut,.04,.42,.36,e*(c/2-.02),0,.18);for(let e of[-.14,.02])t.box("satin",N.dark,.1,.07,.26,e,.16,.2,"soft");t.box("wood",N.walnut,c,.12,.022,0,1.68,.012);for(let e=0;e<4;e++)t.add("metal","cyl",N.dark,.02,.07,.02,-c/2+c/4*(e+.5),1.73,.05,Math.PI/2);return t.box("fabric",N.green,.3,.86,.1,-c/2+c/8,.84,.075,"soft"),t},hooks(c){let t=new Rt("hooks",c,.14),e=c>.6?4:2;t.hung=!0,t.box("wood",N.walnut,c,.12,.022,0,1.68,.012);for(let i=0;i<e;i++)t.add("metal","cyl",N.dark,.02,.07,.02,-c/2+c/e*(i+.5),1.73,.05,Math.PI/2);t.box("fabric",N.green,Math.min(.32,c*.6),.9,.1,-c/2+c/e/2+.06,.8,.075,"soft");let n=c/2-c/e/2;return t.box("fabric",N.clay,.06,.75,.035,n-.03,.98,.05).box("fabric",N.clay,.06,.55,.035,n+.035,1.18,.05)},hallmirror(c){let t=new Rt("mirror",c,.05);return t.hung=!0,t.box("wood",N.walnut,c,1.5,.024,0,.45,.014).box("mirror","#ffffff",c-.07,1.43,.006,0,.485,.029)},picture(c,t){let e=new Rt("picture",c,.04);e.hung=!0;let n=c*.72;return e.box("wood",N.walnut,c,n,.022,0,1.62-n/2,.013).box("matte",N.white,c-.05,n-.05,.004,0,1.645-n/2,.025).add("art"+t%2,"pic","#ffffff",c-.16,n-.14,.001,0,1.62,.029)},towels(){let c=new Rt("towel rail",.5,.1);c.hung=!0;for(let t of[-.23,.23])c.cyl("metal",N.steel,.014,.8,t,.95,.06);for(let t=0;t<7;t++)c.add("metal","cyl",N.steel,.02,.46,.02,0,1+t*.12,.06,0,0,Math.PI/2);for(let t of[-.23,.23])c.box("metal",N.steel,.02,.02,.06,t,1.35,.03);return c.box("fabric",N.clay,.34,.44,.035,0,1.16,.075,"soft"),c},pouf(){return new Rt("pouf",.5,.5).add("fabric","cyl",N.sand,.48,.42,.48,0,.21,.25)},outdoor(){let c=new Rt("balcony table",1.5,.62);return c.cyl("wood",N.oak,.24,.03,0,.6,.31).cyl("metal",N.dark,.02,.6,0,0,.31).cyl("metal",N.dark,.15,.015,0,0,.31),Fs(c,-.5,.31,Math.PI/2),Fs(c,.5,.31,-Math.PI/2),c}};function Fs(c,t,e,n){let i=Math.cos(n),s=Math.sin(n),r=(a,l)=>[t+a*i+l*s,e-a*s+l*i],o=(a,l,h,u,f,d,p,y,g,M=0)=>{let[A,R]=r(d,y);c.add(a,g||"box",l,h,u,f,A,p+u/2,R,M,n,0)};o("fabric",N.sand,.42,.06,.42,0,.42,0,"soft"),o("fabric",N.sand,.42,.4,.05,0,.5,-.19,"soft");for(let a of[-.18,.18])for(let l of[-.18,.18])o("wood",N.walnut,.032,.43,.032,a,0,l)}var cl=(c,t,e,n,i,s)=>{let r=i-e,o=s-n,a=Math.max(0,Math.min(1,((c-e)*r+(t-n)*o)/(r*r+o*o||1)));return Math.hypot(c-e-r*a,t-n-o*a)},Dn=(c,t,e)=>{let n=!1;for(let i=0,s=c.length-1;i<c.length;s=i++)c[i].y>e!=c[s].y>e&&t<(c[s].x-c[i].x)*(e-c[i].y)/(c[s].y-c[i].y)+c[i].x&&(n=!n);return n};function Vi(c,t){let e=1e9;for(let n of[c,t])for(let i=0;i<2;i++){let s=n[i+1][0]-n[i][0],r=n[i+1][1]-n[i][1],o=Math.hypot(s,r)||1,a=-r/o,l=s/o,h=y=>{let g=y.map(([M,A])=>M*a+A*l);return[Math.min(...g),Math.max(...g)]},[u,f]=h(c),[d,p]=h(t);if(e=Math.min(e,Math.min(f,p)-Math.max(u,d)),e<=0)return e}return e}var Bc=(c,t,e,n,i)=>{let[s,r,,o]=c,a=r[0]-s[0],l=r[1]-s[1],h=o[0]-s[0],u=o[1]-s[1],f=a*a+l*l,d=h*h+u*u,p=0,y=1;for(let[g,M,A]of[[a,l,f],[h,u,d]]){let R=((t-s[0])*g+(e-s[1])*M)/A,T=((n-t)*g+(i-e)*M)/A;if(Math.abs(T)<1e-9){if(R<=0||R>=1)return!1;continue}let C=(0-R)/T,S=(1-R)/T;p=Math.max(p,Math.min(C,S)),y=Math.min(y,Math.max(C,S))}return y-p>1e-6};function kc(c,t){let{mats:e,geos:n}=up(),i=new xt,s=new xt,r=new ul;i.add(s);let o=(v,_,w)=>new I(v,_,w),a=c.plans.walls(t),l=[],h=[],u=t.balcony,f=(v,_,w,m,x)=>{let b=Math.hypot(w-v,m-_);return Math.abs((x.x-v)*(m-_)-(x.y-_)*(w-v))/b<.02},d=t.rooms.map(v=>{let _=v.poly.length,w=v.poly.map((b,E)=>{let P=v.poly[(E+1)%_],F=Math.hypot(P.x-b.x,P.y-b.y),G=(P.x-b.x)/F,U=(P.y-b.y)/F,X=-U,nt=G;return Dn(v.poly,(b.x+P.x)/2+X*.05,(b.y+P.y)/2+nt*.05)||(X=-X,nt=-nt),{i:E,x:b.x,z:b.y,ex:P.x,ez:P.y,L:F,ux:G,uz:U,nx:X,nz:nt,h:.06,doors:[],wins:[]}}).filter(b=>b.L>.02),m=(b,E)=>(E.x-b.x)*b.ux+(E.y-b.z)*b.uz;for(let b of w){for(let[E,P,F,G,,U]of a)if(f(b.x,b.z,b.ex,b.ez,{x:E,y:P})&&f(b.x,b.z,b.ex,b.ez,{x:F,y:G})){let X=m(b,{x:E,y:P}),nt=m(b,{x:F,y:G});Math.min(b.L,Math.max(X,nt))-Math.max(0,Math.min(X,nt))>.05&&(b.h=Math.max(b.h,al(c,U)))}for(let E of t.doors)if(f(b.x,b.z,b.ex,b.ez,E.a)&&f(b.x,b.z,b.ex,b.ez,E.b)){let P=m(b,E.a),F=m(b,E.b),G=Math.max(0,Math.min(P,F)),U=Math.min(b.L,Math.max(P,F));U-G>.2&&b.doors.push({a:G,b:U,open:!!E.open,entrance:!!E.entrance,d:E})}for(let E of t.windows)if(E.room===v.i&&f(b.x,b.z,b.ex,b.ez,E.a)&&f(b.x,b.z,b.ex,b.ez,E.b)){let P=m(b,E.a),F=m(b,E.b);b.wins.push({a:Math.max(0,Math.min(P,F)),b:Math.min(b.L,Math.max(P,F)),door:E.door})}}let x=/^(bath|wc)$/.test(v.key);return w.forEach((b,E)=>{b.wins.sort((U,X)=>U.a-X.a);let P=w[(E+w.length-1)%w.length],F=w[(E+1)%w.length],G=b.wins.map(U=>({...U}));b.wins.forEach((U,X)=>{U.leaf=U.door?[G[X].a,G[X].b]:null,U.frost=x,U.y0=x?1.1:U.door?.03:hp,U.y1=x?2.1:cp,!x&&(U.a=X?(G[X-1].b+G[X].a)/2+.09:Math.min(U.a,P.h+.14),U.b=X<G.length-1?(G[X].b+G[X+1].a)/2-.09:Math.max(U.b,b.L-F.h-.14))})}),{r:v,key:v.key,poly:v.poly,walls:w,wet:x,tiled:x||v.key==="kitchen",items:[]}}),p=(v,_,w,m=!0)=>{let x=new bs(new Pi(v.map(E=>new st(E.x,m?-E.y:E.y))));x.rotateX(m?-Math.PI/2:Math.PI/2),x.translate(0,_,0);let b=new Ct(x,e[w]);return b.receiveShadow=!0,s.add(b),b};for(let v of d)p(v.poly,0,v.tiled?"wet":"parquet").name="floor";p(t.outline,-.16,"facade",!1),u&&(p(u.poly,-.01,"deck").name="floor",p(u.poly,-.16,"facade",!1));let y=p(t.outline,ve,"ceiling",!1);y.name="ceiling";let g=new Ae(1,1,1),M=[],A=(v,_,w,m,x,b,E,P=0)=>{let F=Math.hypot(w-v,m-_);F>.01&&E-b>.005&&M.push([(v+w)/2,(b+E)/2,(_+m)/2,F+P,E-b,x*2,-Math.atan2(m-_,w-v)])},R=d.flatMap(v=>v.walls.flatMap(_=>_.wins.map(w=>({w:_,v:w}))));for(let[v,_,w,m,,x]of a){let b=al(c,x)-.004,E=Math.hypot(w-v,m-_),P=(w-v)/E,F=(m-_)/E,G=B=>[v+P*B,_+F*B],U=x!=="outer"?[]:R.filter(({w:B})=>f(v,_,w,m,{x:B.x,y:B.z})&&f(v,_,w,m,{x:B.ex,y:B.ez})).map(({w:B,v:K})=>{let ot=k=>(B.x+B.ux*k-v)*P+(B.z+B.uz*k-_)*F,it=ot(K.a),mt=ot(K.b);return{a:Math.max(0,Math.min(it,mt)),b:Math.min(E,Math.max(it,mt)),v:K}}).filter(B=>B.b-B.a>.05).sort((B,K)=>B.a-K.a),X=0,nt=(B,K)=>{if(K-B<.01)return;let ot=G(B),it=G(K),mt=(B<.01?b:0)+(K>E-.01?b:0),k=((K>E-.01?b:0)-(B<.01?b:0))/2;A(ot[0]+P*k,ot[1]+F*k,it[0]+P*k,it[1]+F*k,b,0,ve,mt),l.push([...ot,...it])};for(let{a:B,b:K,v:ot}of U){nt(X,B);let it=G(B),mt=G(K);if(A(...it,...mt,b,-.02,ot.y0),A(...it,...mt,b,ot.y1,ve),ot.leaf){let k=B+Math.abs(ot.leaf[0]-ot.a),H=K-Math.abs(ot.b-ot.leaf[1]),$=G(Math.min(k,H)),Q=G(Math.max(k,H));l.push([...it,...$],[...Q,...mt])}else l.push([...it,...mt]);X=K}nt(X,E)}for(let v of t.doors)v.open||A(v.a.x,v.a.y,v.b.x,v.b.y,al(c,v.entrance?"party":"inner")-.004,pn,ve);let T=new ge(g,e.facade,Math.max(1,M.length)),C=new It;M.forEach(([v,_,w,m,x,b,E],P)=>{C.position.set(v,_,w),C.rotation.set(0,E,0),C.scale.set(m,x,b),C.updateMatrix(),T.setMatrixAt(P,C.matrix)}),T.castShadow=!0,T.receiveShadow=!0,T.name="walls",s.add(T);let S=[],L=new Rt("trim",0,0),D=(v,_,w,m)=>{let x=Math.cos(m),b=Math.sin(m),E=new Oe,P=new Bt,F=new Bt().setFromAxisAngle(o(0,1,0),m);for(let G of v.parts)P.setFromEuler(E.set(G.rx,G.ry,G.rz)).premultiply(F),S.push({p:G,m:new at().compose(o(_+G.x*x+G.z*b,G.y,w-G.x*b+G.z*x),P.clone(),o(G.w,G.h,G.d))})},z=(v,_,w,m,x,b,E,P,F)=>L.add(v,"box",_,w,m,x,b,E,P,0,F,0);for(let v of d)for(let _ of v.walls){let w=-Math.atan2(_.uz,_.ux),m={x:_.nx,z:_.nz},x=U=>[_.x+_.ux*U,_.z+_.uz*U],b=v.wet?"bathWall":"wall",E=(U,X,nt,B,K=b)=>r.face(K,...x(U),...x(X),nt,B,m,_.h),P=[..._.doors.map(U=>({a:U.a,b:U.b,y0:0,y1:U.open?ve:pn,door:U})),..._.wins.map(U=>({a:U.a,b:U.b,y0:U.y0,y1:U.y1,win:U}))].sort((U,X)=>U.a-X.a),F=0,G=(U,X)=>{if(X-U<.03)return;let nt=x(U),B=x(X);r.face("edge",...nt,...B,.004,.2,m,_.h+.004),v.wet||z("satin",N.white,X-U,.08,.016,(nt[0]+B[0])/2+m.x*(_.h+.008),.04,(nt[1]+B[1])/2+m.z*(_.h+.008),w)};for(let U of P){E(F,U.a,0,ve),G(F,U.a),E(U.a,U.b,0,U.y0),E(U.a,U.b,U.y1,ve),F=Math.max(F,U.b);let X=x((U.a+U.b)/2),nt=U.b-U.a;if(U.door){{let B=v.wet?.6:v.r.area<8?.7:1.12,K=v.r.area<8?0:Math.max(0,(1.02-nt)/2);h.push({q:v,r:W(_,U.a-K,U.b+K,B)})}if(!U.door.open){for(let B of[U.a,U.b]){let K=x(B);z("satin",N.white,.07,pn+.06,.022,K[0]+m.x*(_.h+.011),(pn+.06)/2,K[1]+m.z*(_.h+.011),w),z("satin",N.white,.02,pn,_.h*2,K[0],pn/2,K[1],w)}z("satin",N.white,nt+.07,.07,.022,X[0]+m.x*(_.h+.011),pn+.03,X[1]+m.z*(_.h+.011),w)}}if(U.win){let B=U.win,K=B.y1-B.y0,ot=-_.h*.35,it=(Q,ct)=>{let Gt=x(Q);return[Gt[0]+m.x*ct,Gt[1]+m.z*ct]},mt=(Q,ct,Gt,ae)=>{let Me=it(Q,ot),Xt=it(ct,ot);r.face(B.frost?"frosted":"glass",...Me,...Xt,Gt,ae,m,0)};B.leaf?(mt(B.a,B.leaf[0],B.y0,B.y1),mt(B.leaf[1],B.b,B.y0,B.y1)):mt(B.a,B.b,B.y0,B.y1);let k=(Q,ct,Gt,ae=.055)=>{let Me=it(Q,ot);z("satin",N.dark,ae,Gt-ct,.075,Me[0],(ct+Gt)/2,Me[1],w)},H=(Q,ct,Gt,ae=.055)=>{let Me=it((Q+ct)/2,ot);z("satin",N.dark,ct-Q,ae,.075,Me[0],Gt,Me[1],w)},$=B.leaf?[B.a,B.leaf[0],B.leaf[1],B.b]:Array.from({length:Math.max(1,Math.round(nt/1.15))+1},(Q,ct,Gt)=>B.a+nt*ct/Math.max(1,Math.round(nt/1.15)));if($.forEach((Q,ct)=>k(ct===0?Q+.028:ct===$.length-1?Q-.028:Q,B.y0,B.y1)),H(B.a,B.b,B.y1-.028),B.leaf?(H(B.a,B.leaf[0],B.y0+.028),H(B.leaf[1],B.b,B.y0+.028)):H(B.a,B.b,B.y0+.028),!B.leaf){let Q=it((B.a+B.b)/2,_.h/2+.03);z("satin",N.white,nt,.03,_.h+.12,Q[0],B.y0-.005,Q[1],w)}for(let Q of[B.a,B.b]){let ct=x(Q);z("satin",N.white,.012,K,_.h*1.3,ct[0]+m.x*_.h*.35,(B.y0+B.y1)/2,ct[1]+m.z*_.h*.35,w)}if(!B.frost&&v.key!=="kitchen"&&(nt>2||v.walls.reduce((Q,ct)=>Q+ct.wins.length,0)<3)){let Q=Math.min(.42,nt*.16),ct=it(B.a+Q/2+.01,_.h+.075),Gt=it(B.b-Q/2-.01,_.h+.075),ae=it((B.a+B.b)/2,_.h+.075),Me=Math.atan2(m.x,m.z);for(let Xt of[ct,Gt])L.add("drape","drape",N.linen,Q,2.56,.07,Xt[0],1.31,Xt[1],0,Me,0);z("metal",N.dark,nt+.1,.022,.022,ae[0],2.6,ae[1],w)}}}E(F,_.L,0,ve),G(F,_.L)}function W(v,_,w,m){let x=[v.x+v.ux*_,v.z+v.uz*_],b=[v.x+v.ux*w,v.z+v.uz*w];return[x,b,[b[0]+v.nx*m,b[1]+v.nz*m],[x[0]+v.nx*m,x[1]+v.nz*m]]}let q=t.doors.find(v=>v.entrance);if(q){let v=Math.hypot(q.b.x-q.a.x,q.b.y-q.a.y),_=-Math.atan2(q.b.y-q.a.y,q.b.x-q.a.x),w=(q.a.x+q.b.x)/2,m=(q.a.y+q.b.y)/2,x=Math.cos(_),b=-Math.sin(_),E=d.flatMap(P=>P.walls).find(P=>P.doors.some(F=>F.entrance));if(z("wood",N.walnut,v-.03,pn-.02,.07,w,pn/2,m,_),l.push([q.a.x,q.a.y,q.b.x,q.b.y]),E){for(let F of[.55,1.5])z("wood","#7a5334",v-.3,.72,.012,w+E.nx*.04,F,m+E.nz*.04,_);z("metal",N.steel,.13,.022,.05,w+x*(v/2-.13)+E.nx*.07,1.02,m+b*(v/2-.13)+E.nz*.07,_),z("metal",N.steel,.05,.2,.012,w+x*(v/2-.1)+E.nx*.042,1.04,m+b*(v/2-.1)+E.nz*.042,_),z("rug","#8d7a63",.75,.014,.48,w+E.nx*(E.h+.36),.009,m+E.nz*(E.h+.36),_)}}u&&u.poly.forEach((v,_)=>{let w=u.poly[(_+1)%u.poly.length];if(t.outline.some((P,F)=>{let G=t.outline[(F+1)%t.outline.length];return f(P.x,P.y,G.x,G.y,v)&&f(P.x,P.y,G.x,G.y,w)}))return;let m=Math.hypot(w.x-v.x,w.y-v.y),x=-Math.atan2(w.y-v.y,w.x-v.x),b=(v.x+w.x)/2,E=(v.y+w.y)/2;z("pane","#bcd8dc",m,1,.02,b,.52,E,x),z("satin",N.dark,m+.05,.05,.06,b,1.06,E,x),l.push([v.x,v.y,w.x,w.y])});let Z=[],j=(v,_,w,m,x)=>{let b=v.x+v.ux*_+v.nx*w,E=v.z+v.uz*_+v.nz*w,P=m/2;return[[b-v.ux*P,E-v.uz*P],[b+v.ux*P,E+v.uz*P],[b+v.ux*P+v.nx*x,E+v.uz*P+v.nz*x],[b-v.ux*P+v.nx*x,E-v.uz*P+v.nz*x]]},O=(v,_)=>{let w=(v[0][0]+v[2][0])/2,m=(v[0][1]+v[2][1])/2;return v.map(([x,b])=>{let E=Math.hypot(x-w,b-m)||1;return[x-(x-w)/E*_,b-(b-m)/E*_]})};function V(v,_,w,m){return!_.every(([x,b])=>Dn(v.poly,x,b))||v.walls.some(x=>x!==w&&(Bc(O(_,.005),x.x,x.z,x.ex,x.ez)||_.some(([b,E])=>cl(b,E,x.x,x.z,x.ex,x.ez)<x.h+.01)))||!m.mat&&h.some(x=>x.q===v&&Vi(x.r,_)>.01)?!1:!Z.some(x=>x.q===v&&!(x.low&&m.over)&&Vi(x.rect,_)>(m.gap?-m.gap:.005))}let et=(v,_)=>_.every(([w,m])=>Dn(v.poly,w,m))&&!v.walls.some(w=>Bc(O(_,.01),w.x,w.z,w.ex,w.ez))&&!Z.some(w=>w.q===v&&!w.low&&!w.hung&&Vi(w.rect,_)>.05);function Y(v,_,w,m,x){let b=Math.atan2(_.nx,_.nz),E=_.x+_.ux*w+_.nx*m,P=_.z+_.uz*w+_.nz*m,F={o:x.o,q:v,rect:j(_,w,m,x.w,x.d),hung:!!x.hung,low:!!x.low,tall:!!x.tall,it:x,w:_,t:w,off:m,x:E,z:P,ry:b};return Z.push(F),D(x,E,P,b),!F.hung&&!x.low&&S.push({p:{mat:"blob",geo:"flat",color:"#ffffff"},m:new at().compose(o(E+_.nx*(x.d/2),.016,P+_.nz*(x.d/2)),new Bt().setFromAxisAngle(o(0,1,0),b),o(x.w+.3,1,x.d+.3))}),F}function J(v,_,w,m={}){for(let x of w){let b=_(x),E=null;for(let P of v.walls){if(P.L<b.w+.1||m.wall&&!m.wall(P))continue;let F=[...P.doors.map(X=>[X.a-.08,X.b+.08]),...P.wins.filter(X=>!(m.glass&&!X.leaf)).map(X=>[X.a-.02,X.b+.02])],G=m.glass&&P.wins.length,U=Math.max(1,Math.ceil((P.L-b.w)/.1));for(let X=0;X<=U;X++){let nt=b.w/2+(P.L-b.w)*X/U,B=nt-b.w/2,K=nt+b.w/2;if(F.some(([k,H])=>B<H-1e-6&&K>k+1e-6))continue;let ot=P.h+(G?.2:b.hung?0:.018),it=j(P,nt,ot,b.w,b.d);if(!V(v,it,P,b.hung?{mat:!0,...m}:m)||m.front&&!et(v,j(P,nt,ot+b.d,b.w*.8,m.front)))continue;let mt=(m.score?m.score(P,nt,b):0)-(G?3:0);(!E||mt>E.v)&&(E={v:mt,w:P,t:nt,off:ot})}}if(E)return Y(v,E.w,E.t,E.off,b)}return null}let dt=(v,_,w)=>Math.max(_-w.w/2,v.L-_-w.w/2),rt=(v,_)=>-Math.abs(_-v.L/2),ut=(v,_,w)=>-Math.min(_-w.w/2,v.L-_-w.w/2),St=v=>{let _=0,w=0;for(let x of v.walls)for(let b of x.wins)_+=x.nx*(b.b-b.a),w+=x.nz*(b.b-b.a);let m=Math.hypot(_,w);return m?[_/m,w/m]:null},Lt=(v,_,w)=>Array.from({length:Math.max(1,Math.round((v-_)/w)+1)},(m,x)=>+(v-x*w).toFixed(2)),ue=v=>_=>_.nx*v.w.nx+_.nz*v.w.nz<-.9,$t=0,Ot=(v,_)=>{if(!v)return;let w=ht.picture(_,$t++),m=j(v.w,v.t,v.w.h,w.w,w.d);v.w.wins.length||(Z.push({o:w.o,q:v.q,rect:m,hung:!0,it:w,w:v.w,t:v.t,off:v.w.h,x:m[0][0],z:m[0][1],over:v}),D(w,v.w.x+v.w.ux*v.t+v.w.nx*v.w.h,v.w.z+v.w.uz*v.t+v.w.nz*v.w.h,Math.atan2(v.w.nx,v.w.nz)))};function ke(v){let _=St(v),w=x=>_?1-Math.abs(x.nx*_[0]+x.nz*_[1]):0,m=null;for(let x of[2.3,2,1.7]){let b=null,E=ht.sofa(x);for(let P of v.walls)if(!(P.wins.length||P.L<x+.1))for(let F=x/2;F<=P.L-x/2+1e-6;F+=.2){if(P.doors.some(K=>F-x/2<K.b+.08&&F+x/2>K.a-.08))continue;let G=j(P,F,P.h+.018,x,.95);if(!V(v,G,P,{}))continue;let U=P.x+P.ux*F,X=P.z+P.uz*F,nt=0;for(let K of v.walls){if(K.nx*P.nx+K.nz*P.nz>-.9||K.wins.length)continue;let ot=(U-K.x)*K.ux+(X-K.z)*K.uz,it=Math.abs((U-K.x)*K.nx+(X-K.z)*K.nz);ot>.7&&ot<K.L-.7&&it>2.2&&!K.doors.some(mt=>ot>mt.a-.6&&ot<mt.b+.6)&&(nt=Math.max(nt,it<5?3:2))}let B=nt+w(P)+rt(P,F)*.25;(!b||B>b.v)&&(b={v:B,w:P,t:F})}if(b){m=Y(v,b.w,b.t,b.w.h+.018,E);break}}if(m||(m=J(v,ht.sofa,[2,1.6],{glass:!0,score:rt})),m){let x=m.w.x+m.w.ux*m.t,b=m.w.z+m.w.uz*m.t,E=ht.coffee(),P=j(m.w,m.t,m.off+.98,E.w,E.d);V(v,P,m.w,{mat:!0})&&Y(v,m.w,m.t,m.off+.98,E),J(v,ht.tv,[2,1.6,1.3],{wall:ue(m),score:(F,G)=>-Math.abs((x-F.x)*F.ux+(b-F.z)*F.uz-G)})||J(v,ht.tv,[1.6,1.3,1],{score:rt})||J(v,ht.tv,[1.3,1],{glass:!0,score:(F,G)=>-Math.abs(Math.hypot(F.x+F.ux*G-m.x,F.z+F.uz*G-m.z)-2.6)}),Ot(m,.95)}for(let x=0;x<(v.r.area>35?3:1);x++)J(v,ht.shelf,[1.2,.9],{gap:.1,score:ut});J(v,ht.plant,[0],{glass:!0,score:(x,b,E)=>ut(x,b,E)+(x.wins.length?3.5:0)}),J(v,ht.floorlamp,[0],{glass:!0,score:(x,b,E)=>m?-Math.hypot(x.x+x.ux*b-m.x,x.z+x.uz*b-m.z):ut(x,b,E)}),v.r.area>24&&fe(v,null,[[4,1.5]]),v.r.area>20&&J(v,ht.armchair,[0],{glass:!0,gap:.1,score:(x,b)=>m?-Math.hypot(x.x+x.ux*b-m.x,x.z+x.uz*b-m.z):0})}function vt(v,_){let w=St(v),m=J(v,([x,b])=>ht.bed(x,b),_?[[1.6,2.6],[1.6,1.72],[1.4,2.3],[1.4,1.52],[.9,1.5],[.9,1.02]]:[[1.4,2.3],[1.4,1.52],[.9,1.5],[.9,1.02]],{score:(x,b)=>(w?1.4*(1-Math.abs(x.nx*w[0]+x.nz*w[1])):0)+rt(x,b)*.3})||J(v,([x,b])=>ht.bed(x,b),[[1.4,1.52],[.9,1.02]],{glass:!0,score:rt});if(J(v,x=>ht.wardrobe(x),Lt(v.r.area>14?2.4:1.8,.9,.3),{gap:.04,front:.5,score:(x,b,E)=>ut(x,b,E)+(m&&x===m.w?-1.5:0)+(w?-.6*Math.max(0,x.nx*w[0]+x.nz*w[1]):0)}),Ot(m,.8),!d.some(x=>x.key==="living")&&v.r.area>18){let x=J(v,ht.sofa,[2,1.7],{gap:.3,score:rt});x&&Ot(x,.8),J(v,ht.tv,[1.6,1.3],{gap:.1,score:rt})}else v.r.area>12&&J(v,x=>ht.desk(x),[1.2,1],{glass:!0,gap:.08,score:x=>x.wins.length?3.2:0});J(v,ht.plant,[0],{glass:!0,gap:.05,score:(x,b,E)=>ut(x,b,E)+(x.wins.length?3.5:0)})}function fe(v,_,w){let m=null;for(let[x,b]of w){let E=ht.table(x,b);for(let P of v.walls.filter(F=>F.L>.6))for(let F=E.w/2;F<P.L;F+=.2)for(let G=P.h+.12;G<5;G+=.2){let U=j(P,F,G,E.w,E.d);if(!V(v,U,P,{gap:.1}))continue;if(_){let K=j(_.w,_.t,_.off,_.it.w,_.it.d+.7);if(Vi(K,U)>.02)continue}let X=(U[0][0]+U[2][0])/2,nt=(U[0][1]+U[2][1])/2,B=Math.min(2,...v.walls.map(K=>cl(X,nt,K.x,K.z,K.ex,K.ez)-K.h))+(_&&P===_.w?.1:0)+(_?0:-.5*Math.max(0,2.6-Math.min(9,...Z.filter(K=>K.q===v&&!K.hung).map(K=>Math.hypot(K.x-X,K.z-nt)))));(!m||B>m.v)&&(m={v:B,u:P,t:F,o:G,it:E})}if(m)break}m&&Y(v,m.u,m.t,m.o,m.it)}function Ie(v){let _=Lt(3.6,1.8,.3).concat(1.5,1.2).find(x=>{let b=Z.length,E=S.length,P=J(v,ht.kitchen,[[x,!1]]);return Z.length=b,S.length=E,P}),w=v.walls.flatMap(x=>x.wins.map(b=>[x.x+x.ux*(b.a+b.b)/2,x.z+x.uz*(b.a+b.b)/2])),m=null;if(_){let x=[Z.length,S.length],b={score:(U,X,nt)=>ut(U,X,nt)*.5+U.L*.05},E=U=>{let X=U.ry,nt=U.x+U.it.fridge*Math.cos(X),B=U.z-U.it.fridge*Math.sin(X);return w.length?Math.min(...w.map(([K,ot])=>Math.hypot(K-nt,ot-B))):0},P=J(v,ht.kitchen,[[_,!1]],b),F=E(P);Z.length=x[0],S.length=x[1];let G=J(v,ht.kitchen,[[_,!0]],b);E(G)>=F?m=G:(Z.length=x[0],S.length=x[1],m=J(v,ht.kitchen,[[_,!1]],b))}if(m){let x=m.it.splash,b=Math.cos(m.ry),E=Math.sin(m.ry),P=F=>[m.x+F*b-m.w.nx*.015,m.z-F*E-m.w.nz*.015];r.face("splash",...P(x[0]),...P(x[1]),.9,1.46,{x:m.w.nx,z:m.w.nz},.004)}fe(v,m,[[4,1.5],[4,.95],[2,.8]]),J(v,ht.plant,[0],{glass:!0,wall:x=>x.wins.length,gap:.05,score:(x,b,E)=>ut(x,b,E)+(x.wins.length?3.5:0)})}function ai(v){let _=()=>J(v,ht.toilet,[0],{gap:.1,front:.4,score:ut})||J(v,ht.toilet,[0],{front:.3,score:ut}),w=()=>J(v,ht.sink,v.r.area>4?[.9,.75,.6,.5]:[.6,.5],{gap:.04,front:.4,score:rt})||J(v,ht.sink,[.5],{front:.3,score:ut}),m=(v.key==="wc"?[]:[...v.r.area>3?[1.7,1.6,1.5].map(E=>()=>J(v,ht.tub,[E],{score:ut})):[],()=>J(v,ht.shower,[.9],{score:ut}),()=>J(v,ht.shower,[.8],{score:ut})]).concat(()=>!0),x=Z.length,b=S.length;for(let E of m){if(E()&&_()&&w())break;E!==m[m.length-1]&&(Z.length=x,S.length=b)}v.r.area>4.5&&J(v,ht.washer,[0],{gap:.03,score:ut}),J(v,ht.towels,[0],{score:rt})}function Wi(v){let _=J(v,m=>ht.wardrobe(m,!0),Lt(2.1,.9,.3),{front:.7,score:(m,x,b)=>ut(m,x,b)+m.L*.05})||J(v,m=>ht.wardrobe(m,!0),[1.2,.9],{front:.5,score:ut}),w=J(v,ht.bench,[1,.8],{gap:.05,front:.55,score:(m,x)=>_?-.2*Math.hypot(m.x+m.ux*x-_.x,m.z+m.uz*x-_.z):0})||J(v,ht.hooks,[.8,.5,.36],{gap:.03,score:rt});J(v,ht.hallmirror,[.55,.4,.3],{gap:.04,score:(m,x)=>w?-Math.hypot(m.x+m.ux*x-w.x,m.z+m.uz*x-w.z):rt(m,x)})}let xn=!0;for(let v of d)if(v.key==="living")ke(v);else if(/^bedroom/.test(v.key))vt(v,xn),xn=!1;else if(v.key==="kitchen")Ie(v);else if(v.wet)ai(v);else if(v.key==="hall")Wi(v);else if(v.key==="dressing"){for(let _=0;_<2;_++)J(v,w=>ht.wardrobe(w),Lt(2.4,.9,.3),{gap:.04,score:w=>w.L});J(v,ht.pouf,[0],{gap:.1,score:rt}),Z.some(_=>_.q===v)||J(v,ht.shelf,[.9,.7],{score:rt})||J(v,ht.hooks,[.8,.5],{score:rt})}if(u){let v=u;if(v.w>1.6&&v.h>.9||v.h>1.6){let w=ht.outdoor(),m=v.w>=v.h?0:Math.PI/2,x=v.x+v.w/2,b=v.y+v.h/2,E=Math.cos(m),P=Math.sin(m),F=x-.31*P,G=b-.31*E;D(w,F,G,m);let U=(X,nt)=>[F+X*E+nt*P,G-X*P+nt*E];Z.push({o:w.o,q:null,rect:[U(-.75,0),U(.75,0),U(.75,.62),U(-.75,.62)],it:w,x:F,z:G,ry:m})}}let Mt=d.map(v=>{let _=[v.r.label.x,v.r.label.y,-1],w=v.poly.map(x=>x.x),m=v.poly.map(x=>x.y);for(let x=1;x<10;x++)for(let b=1;b<10;b++){let E=Math.min(...w)+(Math.max(...w)-Math.min(...w))*x/10,P=Math.min(...m)+(Math.max(...m)-Math.min(...m))*b/10;if(!Dn(v.poly,E,P))continue;let F=Math.min(...v.walls.map(G=>cl(E,P,G.x,G.z,G.ex,G.ez)));F>_[2]+.02&&(_=[E,P,F])}return{key:v.key,i:v.r.i,x:_[0],z:_[1],free:_[2]}}),_n=new Rt("lamps",0,0);for(let v of Mt)/^(living|bedroom|kitchen)/.test(v.key)?_n.add("metal","cyl",N.dark,.1,.03,.1,v.x,ve-.015,v.z).add("metal","cyl",N.dark,.008,.26,.008,v.x,ve-.15,v.z).add("glow","cone","#ffe9c4",.46,.17,.46,v.x,ve-.33,v.z):_n.add("glow","cyl","#fff0d4",.34,.05,.34,v.x,ve-.03,v.z).add("metal","cyl",N.steel,.38,.02,.38,v.x,ve-.012,v.z);D(L,0,0,0),r.build(e,s,v=>v==="wall"||v==="bathWall");let Ve=new xt;Ve.name="furniture",s.add(Ve);let Qe=new xt;Qe.name="lamps",s.add(Qe);let Un=new lt,li={blob:1,pane:1,glow:1,mirror:1,rug:1},Pe=(v,_)=>{let w=new Map;for(let m of v){let x=m.p.mat+"|"+m.p.geo;w.has(x)||w.set(x,[]),w.get(x).push(m)}for(let[m,x]of w){let[b,E]=m.split("|"),P=new ge(n[E],e[b],x.length);x.forEach((F,G)=>{P.setMatrixAt(G,F.m),P.setColorAt(G,Un.set(F.p.color))}),P.castShadow=!li[b],P.receiveShadow=b!=="glow"&&b!=="blob"&&b!=="mirror",P.name=m,b==="blob"&&(P.renderOrder=1),b==="pane"&&(P.renderOrder=4),P.frustumCulled=!1,_.add(P)}};Pe(S,Ve);let Fn=S.length;S.length=0,D(_n,0,0,0),Pe(S,Qe);let On=Z.map(v=>{let _=1e9,w=-1e9,m=1e9,x=-1e9,b=1e9,E=-1e9,P=o(0,0,0),F=new Bt,G=new Oe;for(let it of v.it.parts){F.setFromEuler(G.set(it.rx,it.ry,it.rz));for(let mt=0;mt<8;mt++){let k=it.geo==="ball"?.62:1;P.set((mt&1?.5:-.5)*it.w*k,(mt&2?.5:-.5)*it.h*k,(mt&4?.5:-.5)*it.d*k).applyQuaternion(F),_=Math.min(_,it.x+P.x),w=Math.max(w,it.x+P.x),m=Math.min(m,it.z+P.z),x=Math.max(x,it.z+P.z),b=Math.min(b,it.y+P.y),E=Math.max(E,it.y+P.y)}}let U=v.ry==null?Math.atan2(v.w.nx,v.w.nz):v.ry,X=v.over?v.w.x+v.w.ux*v.t+v.w.nx*v.off:v.x,nt=v.over?v.w.z+v.w.uz*v.t+v.w.nz*v.off:v.z,B=Math.cos(U),K=Math.sin(U),ot=(it,mt)=>[X+it*B+mt*K,nt-it*K+mt*B];return{o:v.o,room:v.q?v.q.r.i:-1,key:v.q?v.q.key:"balcony",rect:[ot(_,m),ot(w,m),ot(w,x),ot(_,x)],y0:b,y1:E,back:m,hung:v.hung,low:v.low,tall:!!v.it.tall}}),He=t.rooms.map(v=>({i:v.i,key:v.key,area:v.area,cx:v.label.x,cy:v.label.y}));return u&&He.push({i:t.rooms.length,key:u.kind==="terrace"?"terrace":u.kind==="loggia"?"loggia":"balcony",area:u.area,cx:u.x+u.w/2,cy:u.y+u.h/2}),{group:i,inner:s,rooms:He,geo:d,walls:l,items:On,spots:Mt,parts:Fn,windows:d.flatMap(v=>v.walls.flatMap(_=>_.wins.map(w=>({room:v.r.i,key:v.key,wall:+_.L.toFixed(2),width:+(w.b-w.a).toFixed(2),y0:w.y0,y1:w.y1,frosted:!!w.frost,x:_.x+_.ux*(w.a+w.b)/2,z:_.z+_.uz*(w.a+w.b)/2,nx:-_.nx,nz:-_.nz})))),setCeiling(v){y.visible=Qe.visible=v},dispose(){i.traverse(v=>{v.isInstancedMesh?(v.dispose(),v.geometry===g&&g.dispose()):v.geometry&&v.geometry.dispose()})}}}var fp={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]},no=c=>Math.atan2(Math.sin(c),Math.cos(c)),dp={bed:5,sofa:4,kitchen:4,sink:3,toilet:2,tub:2,shower:2,closet:2,table:2};function Vc(c,t,e){if(!c||!c.plans||t.slot==null||!(t.slot>=0))return null;let n=c.plans.forUnit(t.block,t.floor,t.areas,t.slot,t.rooms,{terrace:t.kind==="penthouse"});if(!n)return null;let i=c.plans.layout(t.rooms,t.area,null,n);if(!i||!i.rooms||!i.rooms.length||!i.windows.length)return null;let s=kc(c,i),r=s.group,o=i.w/2,a=i.d/2;s.inner.position.set(-o,0,-a),r.updateMatrixWorld(!0);let l=new Ct(new Ae(i.w+1,.1,i.d+1),new At);l.position.set(0,2.78,0),l.castShadow=!0,l.visible=!1,r.add(l);let h=!1,u=_=>({x:_.x-o,z:_.y-a}),f=s.walls.map(([_,w,m,x])=>[_-o,w-a,m-o,x-a]),d=(_,w)=>{let m=!1,x=i.outline;for(let b=0,E=x.length-1;b<x.length;E=b++)x[b].y>w!=x[E].y>w&&_<(x[E].x-x[b].x)*(w-x[b].y)/(x[E].y-x[b].y)+x[b].x&&(m=!m);return m},p=i.windows.map(_=>{let w=Math.hypot(_.b.x-_.a.x,_.b.y-_.a.y)||1,m=(_.a.x+_.b.x)/2,x=(_.a.y+_.b.y)/2,b=(_.b.y-_.a.y)/w,E=-(_.b.x-_.a.x)/w;return d(m+b*.2,x+E*.2)&&(b=-b,E=-E),{room:_.room,L:w,x:m-o,z:x-a,nx:b,nz:E}}),y=_=>{let w=i.rooms.find(x=>x.i===_.room);if(!w)return 9;let m=0;return w.poly.forEach((x,b)=>{let E=w.poly[(b+1)%w.poly.length],P=Math.hypot(E.x-x.x,E.y-x.y)||1,F=X=>Math.abs((X.x-x.x)*(E.y-x.y)-(X.y-x.y)*(E.x-x.x))/P,G={x:(_.a.x+_.b.x)/2,y:(_.a.y+_.b.y)/2},U=((G.x-x.x)*(E.x-x.x)+(G.y-x.y)*(E.y-x.y))/P;F(_.a)<.03&&F(_.b)<.03&&U>-.05&&U<P+.05&&(m=Math.max(m,P))}),m};i.windows.forEach((_,w)=>{p[w].counted=y(_)>=.9}),p.some(_=>_.counted)||p.forEach(_=>{_.counted=!0});let g=new Map;for(let _ of p){let w=Math.round(Math.atan2(_.nx,-_.nz)/(Math.PI/4)),m=g.get(w)||[0,0,0];m[0]+=_.L,m[1]+=_.nx*_.L,m[2]+=_.nz*_.L,g.set(w,m)}let M=t.sides&&t.sides.length?t.sides[0]:t.model.front?"S":"N",[A,R]=fp[M],T=(_,w)=>Math.abs(_)>Math.abs(w)?_>0?"E":"W":w>0?"S":"N",C=(_,w)=>{let m={};for(let x of p){if(!x.counted)continue;let b=T(x.nx*_+x.nz*w,-x.nx*w+x.nz*_);m[b]=(m[b]||0)+1}return Object.keys(m).sort((x,b)=>m[b]-m[x]||"NESW".indexOf(x)-"NESW".indexOf(b))},S=(t.sides||[]).join(),L=_=>[..._].sort().join(),D=_=>Math.max(..._)-Math.min(..._),z=_=>{let w=Math.cos(_),m=Math.sin(_);return Math.max(0,D(i.outline.map(x=>x.x*w+x.y*m))-28.1,D(i.outline.map(x=>-x.x*m+x.y*w))-22.1)},W=[...g.values()].flatMap(([_,w,m])=>[0,4,-4,8,-8,12,-12,16,-16,20,-20,24,-24,28,-28,32,-32,36,-36,40,-40,44,-44].map(x=>{let b=no(Math.atan2(A,R)-Math.atan2(w,m)+x*Math.PI/180),E=C(Math.cos(b),Math.sin(b));return{th:b,mx:w/_,mz:m/_,score:(E.join()===S?2e3:L(E)===L(t.sides||[])?1e3:0)+_-Math.abs(x)*4-z(b)*150}})).sort((_,w)=>w.score-_.score)[0],{mx:q,mz:Z,th:j}=W,O=Math.cos(j),V=Math.sin(j),et=(_,w)=>[_*O+w*V,-_*V+w*O],Y=p.filter(_=>_.nx*q+_.nz*Z>.9),J=Y.reduce((_,w)=>_+w.x,0)/Y.length,dt=Y.reduce((_,w)=>_+w.z,0)/Y.length,[rt,ut]=et(J,dt),St={x:(A?t.model.bx+A*13.6:t.model.x)-rt,z:(R?t.model.bz+R*10.7:t.model.z)-ut},Lt={hx:14.05,hz:11.05},ue=_=>_.map(w=>{let[m,x]=et(w.x-o,w.y-a);return[m+St.x,x+St.z]}),$t=(_,w,m)=>{let x=ue(i.outline).map(P=>P[m]),b=Math.min(...x)-(_-w),E=_+w-Math.max(...x);return b<0&&E<0?(E-b)/2:b<0?-b:E<0?E:0};St.x+=$t(t.model.bx,Lt.hx,0),St.z+=$t(t.model.bz,Lt.hz,1);let Ot=ue(i.outline),ke=Math.max(0,...Ot.map(([_,w])=>Math.max(Math.abs(_-t.model.bx)-Lt.hx,Math.abs(w-t.model.bz)-Lt.hz))),vt=(_,w,m)=>{let x=!1;for(let b=0,E=_.length-1;b<_.length;E=b++)_[b].y>m!=_[E].y>m&&w<(_[E].x-_[b].x)*(m-_[b].y)/(_[E].y-_[b].y)+_[b].x&&(x=!x);return x},fe=i.rooms.filter(_=>/balcony|terrace|loggia/.test(_.key||"")).map(_=>_.poly).concat(i.balcony&&i.balcony.poly?[i.balcony.poly]:[]),Ie={living:"living",kitchen:"kitchen",bath:"bath",wc:"bath",hall:"hall",dressing:"dressing",balcony:"balcony",loggia:"balcony",terrace:"terrace"},ai=s.rooms.filter(_=>/^bedroom/.test(_.key)).length,Wi=0,xn=_=>_.map(([w,m])=>[w-o,m-a]),Mt=s.items.filter(_=>!_.hung&&!_.low).map(_=>({..._,rect:xn(_.rect)})),_n=Mt.filter(_=>_.tall).flatMap(_=>_.rect.map((w,m)=>[...w,..._.rect[(m+1)%4]])),Ve=f.concat(_n),Qe=(_,w,[m,x,b,E])=>{let P=b-m,F=E-x,G=Math.max(0,Math.min(1,((_-m)*P+(w-x)*F)/(P*P+F*F||1)));return Math.hypot(_-m-P*G,w-x-F*G)},Un=(_,w,m)=>{let x=!0;for(let E=0;E<4;E++){let P=m[E],F=m[(E+1)%4];(F[0]-P[0])*(w-P[1])-(F[1]-P[1])*(_-P[0])<0&&(x=!1)}let b=!0;for(let E=0;E<4;E++){let P=m[E],F=m[(E+1)%4];(F[0]-P[0])*(w-P[1])-(F[1]-P[1])*(_-P[0])>0&&(b=!1)}return x||b},li=(_,w)=>{let m=9;for(let x of f)m=Math.min(m,Qe(_,w,x)-.08);for(let x of Mt)m=Math.min(m,Un(_,w,x.rect)?-1:Math.min(...x.rect.map((b,E)=>Qe(_,w,[...b,...x.rect[(E+1)%4]]))));return m},Pe=(_,w,m,x)=>{let b=m-_,E=x-w,P=1;for(let[F,G,U,X]of Ve){let nt=U-F,B=X-G,K=nt*E-B*b;if(Math.abs(K)<1e-9)continue;let ot=(nt*(G-w)-B*(F-_))/K,it=(b*(G-w)-E*(F-_))/K;ot>1e-4&&it>=-.001&&it<=1.001&&(P=Math.min(P,ot))}return P},Fn=_=>/^(bath|wc|hall|dressing)/.test(_.key);function On(_){let w=s.geo.find(k=>k.r.i===_.i),m=w?w.poly:i.balcony&&i.balcony.poly;if(!m)return{x:_.cx-o,z:_.cy-a,yaw:0,clear:0,free:0,seen:0};let x=m.map(k=>k.x),b=m.map(k=>k.y),E=Math.min(...x),P=Math.max(...x),F=Math.min(...b),G=Math.max(...b),U=[],X=[],nt=[],B=9;for(let k=0;k<B;k++)for(let H=0;H<B;H++){let $=E+(P-E)*(k+.5)/B,Q=F+(G-F)*(H+.5)/B;Dn(m,$,Q)&&U.push([$-o,Q-a])}for(let k of m){let H=(E+P)/2,$=(F+G)/2;U.push([k.x+(H-k.x)*.06-o,k.y+($-k.y)*.06-a])}for(let k of s.items)if(k.room===_.i&&!k.low){let H=k.rect,$=[(H[0][0]+H[2][0])/2-o,(H[0][1]+H[2][1])/2-a],Q=[(H[2][0]+H[3][0])/2-o,(H[2][1]+H[3][1])/2-a];nt.push([Q[0]+(Q[0]-$[0])*.1,Q[1]+(Q[1]-$[1])*.1,dp[k.o]||1])}let K=w?w.walls.flatMap(k=>k.wins.filter(H=>!H.frost).map(H=>[.25,.5,.75].map($=>{let Q=H.a+(H.b-H.a)*$;return[k.x+k.ux*Q+k.nx*.25-o,k.z+k.uz*Q+k.nz*.25-a]}))):[],ot=null;if(w)for(let k of w.walls)for(let H of k.doors){let $=(H.a+H.b)/2;if(H.entrance&&(ot=[k.x+k.ux*$+k.nx*.2-o,k.z+k.uz*$+k.nz*.2-a]),!(H.entrance&&w.key==="hall"))for(let Q of _.area<8?[.1,.25,.4,.6,.75,.95]:[.6,.75,.95,1.2])for(let ct of[0,-.3,.3,-.6,.6])X.push([k.x+k.ux*($+ct)+k.nx*(k.h+Q)-o,k.z+k.uz*($+ct)+k.nz*(k.h+Q)-a,1])}for(let k of U)X.push([...k,0]);let it=innerWidth<innerHeight?.34:.78,mt=null;for(let k of _.area<8?[.3,.2,.05]:[.5,.4,.3,.2,.05]){for(let[H,$,Q]of X){if(!Dn(m,H+o,$+a))continue;let ct=li(H,$);if(ct<k)continue;let Gt=U.map(([Xt,Yt])=>({a:Math.atan2(-(Xt-H),-(Yt-$)),ok:Math.hypot(Xt-H,Yt-$)>.3&&Pe(H,$,Xt,Yt)>.98})),ae=nt.map(([Xt,Yt,zn])=>({k:zn,a:Math.atan2(-(Xt-H),-(Yt-$)),ok:Math.hypot(Xt-H,Yt-$)>(_.area>8?1.3:.35)&&Pe(H,$,Xt,Yt)>.97})),Me=K.map(Xt=>Xt.map(([Yt,zn])=>({a:Math.atan2(-(Yt-H),-(zn-$)),ok:Pe(H,$,Yt,zn)>.97})));for(let Xt=0;Xt<32;Xt++){let Yt=Xt*Math.PI/16,zn=Le=>Le.ok&&Math.abs(no(Le.a-Yt))<it,_l=Gt.filter(zn).length/Gt.length,yl=Me.length?Me.reduce((Le,Xi)=>Math.max(Le,Xi.filter(zn).length/3),0):0,vl=Pe(H,$,H-Math.sin(Yt)*12,$-Math.cos(Yt)*12)*12,Kc=ot&&_.key==="hall"&&Math.abs(no(Math.atan2(-(ot[0]-H),-(ot[1]-$))-Yt))<it*.75&&Pe(H,$,ot[0],ot[1])>.97?.9:0,Jc=ae.length?ae.filter(Le=>Le.ok&&Math.abs(no(Le.a-Yt))<it*.7).reduce((Le,Xi)=>Le+Xi.k,0)/ae.reduce((Le,Xi)=>Le+Xi.k,0):0,Ml=_l*(it<.5?.45:1)+Jc*(it<.5?1.2:.8)+yl*(it<.5?.15:.5)+(Q?.2:0)+Kc+Math.min(vl,_.key==="hall"?1.5:4)*.07-Math.max(0,.5-ct)*.8;(!mt||Ml>mt.score)&&(mt={x:H,z:$,yaw:Yt,clear:vl,free:ct,seen:_l,glass:yl,score:Ml})}}if(mt)break}return mt}let He=s.rooms.map(_=>{let w=On(_),m=/^bedroom/.test(_.key)?ai>1?e("room.bedroom",{n:++Wi}):e("room.bedroomOne"):e("room."+(Ie[_.key]||"second"));return{i:_.i,key:_.key,name:m,area:_.area,x:w.x,z:w.z,yaw:w.yaw,clear:w.clear,free:w.free,seen:w.seen,glass:w.glass,pitch:_.area<8&&Fn(_)?-.26:_.area<14?-.15:-.1}}).sort((_,w)=>_.key==="living"?-1:w.key==="living"?1:0),v=.28;return{group:r,ceiling:{get visible(){return h},set visible(_){h=_,s.setCeiling(_),l.visible=_}},rooms:He,turn:j,at:St,side:M,size:Math.max(i.w,i.d),kind:"generated",sides:C(O,V),plan:Ot,over:ke,items:s.items,windows:s.windows,looks:s.windows.filter(_=>!_.frosted).map(_=>{let[w,m]=et(_.x-o,_.z-a),[x,b]=et(_.nx,_.nz);return[w+St.x,m+St.z,x,b,_.width/2]}),lamps:s.spots.map(_=>({key:_.key,x:_.x-o,z:_.z-a})),clashes(){let _=Mt,w=[],m=s.items;for(let x=0;x<m.length;x++){let b=m[x];for(let E=x+1;E<m.length;E++){let P=m[E];if(b.low&&!P.tall||P.low&&!b.tall)continue;let F=Math.min(Vi(b.rect,P.rect),Math.min(b.y1,P.y1)-Math.max(b.y0,P.y0));F>.02&&w.push([b.o,P.o,+F.toFixed(3)])}!b.hung&&b.y0>.03&&w.push([b.o,"in the air",+b.y0.toFixed(3)]),b.hung&&b.back>.03&&w.push([b.o,"off the wall",+b.back.toFixed(3)])}for(let x of _)for(let[b,E,P,F]of f)for(let U=0;U<=24;U++)if(Un(b+(P-b)*U/24,E+(F-E)*U/24,x.rect)){w.push([x.o,"wall",0]);break}return w},inside:(_,w)=>vt(i.outline,_+o,w+a)||fe.some(m=>vt(m,_+o,w+a)),move(_,w){for(let m=0;m<4;m++)for(let[x,b,E,P]of f){let F=E-x,G=P-b,U=Math.max(0,Math.min(1,((_-x)*F+(w-b)*G)/(F*F+G*G||1))),X=_-x-F*U,nt=w-b-G*U,B=Math.hypot(X,nt);B<v&&(_+=X/(B||1)*(v-B),w+=nt/(B||1)*(v-B))}return[_,w]},near(_,w){return He.reduce((m,x)=>Math.hypot(x.x-_,x.z-w)<Math.hypot(m.x-_,m.z-w)?x:m)},lampAt(_,w){let m=s.geo.find(E=>Dn(E.poly,_+o,w+a)),x=s.spots.find(E=>m&&E.i===m.r.i)||s.spots[0],b=(i.rooms.find(E=>E.i===x.i)||{area:14}).area;return{x:x.x-o,z:x.z-a,k:Math.max(.22,Math.min(1,b/15))}},sun(_){let w=_.x*O-_.z*V,m=_.x*V+_.z*O,x=0;for(let b of p)x=Math.max(x,(w*b.nx+m*b.nz)/(Math.hypot(w,_.y,m)||1));return{x:w,y:_.y,z:m,meets:Math.max(0,x)}},dispose(){s.dispose(),l.geometry.dispose(),l.material.dispose()}}}var pl=8.15,pp=2.41,Be=11.4,io=27,Hi=2.9,oi=13,Hc=2.8,mp=1.15,Gc=c=>c*pp+1.17,Wc=[[1,-2],[-1,-2],[1,1],[-1,1]],fl=c=>Math.max(0,Math.min(1,(c-Be-.2)/oi))*Hi,Nn=class{constructor(t){this.p=t,this.l=[0];for(let e=1;e<t.length;e++)this.l.push(this.l[e-1]+Math.hypot(t[e][0]-t[e-1][0],t[e][1]-t[e-1][1]));this.length=this.l[this.l.length-1]}at(t){let e=1;for(;e<this.p.length-1&&this.l[e]<t;)e++;let n=this.p[e-1],i=this.p[e],s=(t-this.l[e-1])/(this.l[e]-this.l[e-1]);return[n[0]+(i[0]-n[0])*s,n[1]+(i[1]-n[1])*s]}};function dl(c,t,e,n){let i=Math.sign(c)===t?4:4.4,s=c+t*i,r=e+n*i,o=[];for(let a=0;a<=14;a++){let l=a/14*(Math.PI/2);o.push([s-t*i*Math.cos(l),r-n*i*Math.sin(l)])}return o.push([t*pl,e]),o}function Xc(c,t){let e=new xt,{t:n}=c,i=new Wt;e.name="garage",e.userData.rtSkip=!0;let s=Math.atan2(Hi,oi),r=Math.hypot(Hi,oi),o=Be+.2+oi/2;i.box(566e4,0,Hi/2-.06,o,6.2,.12,r,0,-s).box(566e4,0,Hi-.06,Be+oi+2.2,6.2,.12,4.2);for(let O of[-1,1])i.box(9410458,O*3.2,4.2,Be+8.1,.2,9.6,17.4).box(15249980,O*3.08,.9,o,.04,.16,r,0,-s);for(let O=0;O<5;O++)i.box(15784352,0,Hi*((O+.5)/5)+.02,Be+.2+oi*((O+.5)/5),.1,.02,1.1,0,-s);i.box(566e4,0,-.06,11.35,6.2,.12,.9),i.light("box",13624046,0,4.6,Be+oi+4.3,6.2,6.4,.1);for(let O of[-1,1])i.box(14277852,O*2.82,.5,Be-.1,.26,1,.26).box(13125419,O*2.82,1.03,Be-.1,.28,.06,.28);e.add(i.build(!1));let a=O=>{let V=new xt,et=new Wt;for(let Y=0;Y<6;Y++)et.box(Y%2?14039082:16053488,-O*(.22+Y*.43),0,0,.43,.09,.05);return V.add(et.build(!1)),V.position.set(O*2.82,.92,Be-.1),e.add(V),{a:V,s:O,open:0,want:0}},l={in:a(1),out:a(-1)},h=(O,V)=>{let et=new Ct(new Zt(.2,.2),new At({color:V}));return et.position.set(O,3.2,10.86),et.rotation.y=Math.PI,e.add(et),et},u=h(-2.5,"#4a1712"),f=h(-2.22,"#27e06a"),d=t.free!=null?n("city.freeSpaces",{n:t.free}):t.spaces!=null?n("sign.spaces",{n:t.spaces}):null;if(d){let O=Re(4,.46,re(1024,118,(V,et,Y)=>{V.fillStyle="#0d1a16",V.fillRect(0,0,et,Y),V.fillStyle="#5cf0a0",V.font="700 62px Onest, Arial, sans-serif",V.textAlign="center",V.textBaseline="middle",V.fillText(d,et/2,Y/2+3,et-40)}),{basic:!0});O.position.set(.1,3.2,10.86),O.rotation.y=Math.PI,e.add(O)}let p=re(128,256,O=>{O.fillStyle="#fff",O.fillRect(50,96,28,150),O.beginPath(),O.moveTo(64,6),O.lineTo(114,106),O.lineTo(14,106),O.fill()});for(let O of[8.2,1.2,-5.6])for(let V of[1,-1]){let et=Re(.7,1.4,p,{basic:!0,transparent:!0});et.material.opacity=.8,et.rotation.set(-Math.PI/2,0,V>0?0:Math.PI),et.position.set(V*1.5,.02,O),e.add(et)}let y=[],g=O=>{let V=c.kinds[O%c.kinds.length],et=c.paints[V],Y=c.makeCar(V,et[(O*3+1)%et.length],!1,e),J={obj:Y.outer,wheels:Y.wheels,head:Y.head,tail:Y.tail,length:Y.length,half:Y.half,yaw:0,roll:0};return y.push(J),J},M=(O,V,et,Y)=>{O.obj.position.set(V,fl(et),et),O.yaw=Y,O.obj.rotation.set(0,Y,0)},A=0,R=t.phone?4:8;for(let O of[1,-1])for(let V=-3;V<=3;V++)Wc.some(et=>et[0]===O&&et[1]===V)||(V+(O>0?1:0))%4===0||A>=R||M(g(A++),O*pl,Gc(V),((V+A)%2?O:-O)*Math.PI/2);let T=Wc.map(([O,V])=>({side:O,z:Gc(V),car:null,nose:!0}));for(let O of[0,3]){let V=T[O],et=g(A++);V.car=et,M(et,V.side*pl,V.z,V.side*Math.PI/2)}let C=[g(A++),g(A++)];C.forEach(O=>{O.obj.visible=!1});let S=null,L=1.5,D=0,z={in:0,out:0};function W(){let O=T.filter(Y=>Y.car),V=T.filter(Y=>!Y.car),et=V.length>2||V.length>1&&D%2===0;if(D++,et&&C.length){let Y=V[D%V.length],J=C.shift(),dt=D%3!==0;J.obj.visible=!0,Y.car=J,Y.nose=dt;let rt=dt?[{way:new Nn([[1.5,io],...dl(1.5,Y.side,Y.z,1)])}]:[{way:new Nn([[1.5,io],[1.5,Y.z-(Y.side>0?4:4.4)]])},{way:new Nn(dl(1.5,Y.side,Y.z,-1)),back:!0}];S={c:J,legs:rt,i:0,s:0,v:Hc,gate:l.in,kind:"in"},q(J,rt[0],0)}else if(O.length){let Y=O[D%O.length],J=Y.car,dt=Y.nose?-1:1,rt=dl(-1.5,Y.side,Y.z,dt).reverse();Y.car=null;let ut=Y.nose?[{way:new Nn(rt),back:!0},{way:new Nn([rt[rt.length-1],[-1.5,io]])}]:[{way:new Nn([...rt,[-1.5,io]])}];S={c:J,legs:ut,i:0,s:0,v:0,gate:l.out,kind:"out"}}}let q=(O,V,et)=>{let Y=V.way.at(et+1.35),J=V.way.at(et-1.35),dt=V.back?-1:1,rt=fl(Y[1]),ut=fl(J[1]);O.obj.position.set((Y[0]+J[0])/2,(rt+ut)/2,(Y[1]+J[1])/2),O.yaw=Math.atan2((Y[0]-J[0])*dt,(Y[1]-J[1])*dt),O.obj.rotation.set(-Math.atan2((rt-ut)*dt,Math.hypot(Y[0]-J[0],Y[1]-J[1])),O.yaw,0,"YXZ")};function Z(O){let{c:V,legs:et}=S,Y=et[S.i],J=Y.way.length-S.s,dt=V.obj.position,rt=Y.back?-1:1,ut=Math.sin(V.yaw)*rt,St=Math.cos(V.yaw)*rt,Lt=J,ue=(Be-.1-dt.z)*Math.sign(St||1)-V.length/2,$t=Math.abs(dt.z-Be)<7.5&&Math.abs(St)>.9;S.gate.want=$t&&ue>-V.length-.8?1:0,S.gate.open<.92&&ue>.1&&ue<7&&(Lt=Math.min(Lt,ue-.7));let Ot=t.visitor();if(Ot){let vt=Ot.x-dt.x,fe=Ot.z-dt.z,Ie=vt*ut+fe*St;Math.abs(vt*St-fe*ut)<V.half+.3&&Ie>0&&(Lt=Math.min(Lt,Ie-V.length/2-1.1))}let ke=Math.min(Y.back?mp:Hc,Math.sqrt(Math.max(0,1.6*Lt)));S.v+=Math.max(-4*O,Math.min(1.4*O,ke-S.v)),Lt<.02&&(S.v=0),S.s=Math.min(Y.way.length,S.s+Math.max(0,S.v)*O),q(V,Y,S.s),V.roll+=S.v*O*3*rt;for(let vt of V.wheels)vt.node.rotation.x=V.roll;V.head.forEach(vt=>{vt.material.opacity=.75}),V.tail.forEach(vt=>{vt.material.opacity=ke<S.v-.02||S.v<.1||Y.back?.9:.35}),J<.05&&(S.i++,S.s=0,S.v=0,S.i>=et.length&&([...V.head,...V.tail].forEach(vt=>{vt.material.opacity=0}),S.kind==="out"&&(V.obj.visible=!1,C.push(V)),S.gate.want=0,z[S.kind]++,S=null,L=2.5))}function j(O){if(t.still)return;O=Math.min(O,.1),S?Z(O):(L-=O)<0&&W();let V=!1;for(let et of["in","out"]){let Y=l[et];Y.open+=Math.max(-.7*O,Math.min(.9*O,Y.want-Y.open)),Y.a.rotation.z=-Y.s*Y.open*1.45,V=V||Y.open>.9}f.material.color.set(V?"#27e06a":"#123f22"),u.material.color.set(V?"#4a1712":"#ff3b2a")}return j(0),{group:e,tick:j,blocked(O,V){return y.some(et=>{if(!et.obj.visible||et.obj.position.z>13)return!1;let Y=O-et.obj.position.x,J=V-et.obj.position.z,dt=Math.sin(et.yaw),rt=Math.cos(et.yaw);return Math.abs(Y*dt+J*rt)<et.length/2+.3&&Math.abs(Y*rt-J*dt)<et.half+.3})},state:()=>({cars:y.filter(O=>O.obj.visible).length,empty:14-y.filter(O=>O.obj.visible&&Math.abs(O.obj.position.x)>7).length,moving:S?S.kind:null,done:{...z},gate:{in:+l.in.open.toFixed(2),out:+l.out.open.toFixed(2)},at:S?[S.c.obj.position.x,S.c.obj.position.y,S.c.obj.position.z].map(O=>+O.toFixed(2)):null,text:d,boxes:y.filter(O=>O.obj.visible).map(O=>[O.obj.position.x,O.obj.position.z,O.yaw,O.length,O.half].map(V=>+V.toFixed(3)))}),dispose(){e.traverse(O=>{O.userData.own&&O.geometry&&O.geometry.dispose()})}}}var gn=.36,qc=10.62,gp=8.3,ml={z:2.2,h:6,k:.86},mn={x:9,hx:2.85,back:4.7},Yc=1/.8,Gi=2304812,Zc=10134438,so=15524819,xp=["food","pharmacy","cafe"],_p={food:[14239791,15311162,8367677,15852744,11680328],pharmacy:[15266801,8176568,16777215,12114408,4169615],cafe:[15785407,13208139,9263668,15254671,6064730]},yp={food:"#1f5a3c",pharmacy:"#15706b",cafe:"#6a3f24"},gl=class{constructor(t,e){Object.assign(this,t),this.open=0,this.want=0,this.leaves=[],this.group=new xt,this.group.position.set(this.x,gn,this.z);let n=this.w/2,i=2.2;for(let s of[-1,1]){let r=new Wt,o=new xt;for(let l of[.04,i-.04])r.box(Zc,0,l,0,n,.08,.05);for(let l of[-1,1])r.box(Zc,l*(n/2-.03),i/2,0,.06,i,.05);for(let l of[-1,1])r.box(14146781,-s*(n/2-.13),1.05,l*.055,.035,.5,.035);o.add(r.build(!1));let a=new Ct(new Zt(n-.1,i-.14),e);a.position.y=i/2,o.add(a),this.group.add(o),this.leaves.push([o,s])}this.place()}place(){let t=this.open*this.open*(3-2*this.open);for(let[e,n]of this.leaves)e.position.x=n*(this.w/4+t*this.w*.47)}get pass(){return this.open>.6}update(t,e){this.want=e.some(n=>Math.abs(n.z-this.z)<n.near&&Math.abs(n.x-this.x)<this.w/2+.7)?1:0,this.open!==this.want&&(this.open=this.want?Math.min(1,this.open+t*Yc):Math.max(0,this.open-t*Yc),this.place())}},ro=class{constructor({scene:t,t:e,lobby:n,shops:i}){this.group=new xt,this.group.name="rooms",this.doors=[],this.boxes=[],this.areas=[],this.towers=Ut.map(s=>t.getObjectByName("Tower "+s.code)),this.parts=[],this.glass=new At({color:12903146,transparent:!0,opacity:.17,depthWrite:!1,side:2}),this.hintIn=this.hint(e("city.enter")),this.hintOut=this.hint(e("city.leave")),this.hintMesh=Re(.84,.23,this.hintIn,{basic:!0,transparent:!0}),this.hintMesh.material.side=2,this.hintMesh.visible=!1,this.group.add(this.hintMesh),Ut.forEach((s,r)=>{let o=new xt,a=i.includes(r);if(this.parts.push(o),this.group.add(o),this.openFront(r,a),this.entrance(o,s,r,n(r)),a)for(let l of[-1,1])this.shop(o,s,l,xp[(r*2+(l+1)/2)%3],e)})}hint(t){return re(256,70,(e,n,i)=>{e.fillStyle="rgba(18,44,40,.88)",e.beginPath(),e.roundRect(2,2,n-4,i-4,33),e.fill(),e.fillStyle="#ffe6bd",e.font="700 36px Onest, Arial, sans-serif",e.textAlign="center",e.textBaseline="middle",e.fillText(t,n/2,i/2+2)})}openFront(t,e){let n=Ut[t],i=new at().makeScale(0,0,0),s=new at,r=new I,o=(a,l)=>Math.abs(a)<4.5-l||e&&Math.abs(a)>6+l&&Math.abs(a)<12-l;for(let a of this.towers[t]?this.towers[t].children:[]){if(!a.isInstancedMesh||!/solid|glass/.test(a.name))continue;let l=a.instanceMatrix.array,h=0;for(let u=0;u<a.count;u++){a.getMatrixAt(u,s),r.setFromMatrixPosition(s);let f=r.x-n.x,d=r.z-n.z,p=l[u*16],y=l[u*16+10];if(r.y>2.7||d<9.4||d>10.7||Math.abs(f)>13)continue;let g=Math.abs(p)>20&&Math.abs(y)>1,M=Math.abs(p)>20&&!g,A=a.name==="glass"&&o(f,.1),R=a.name==="solid"&&Math.abs(p)<.12&&o(f,.1);(g||M||A||R)&&(a.setMatrixAt(u,i),h++)}if(a.name==="solid")for(let u=0;u<a.count;u++){let f=u*16,d=l[f+5],p=l[f+13]-d/2,y=Math.abs(l[f+12]-n.x)-Math.abs(l[f])/2,g=l[f+14]-n.z;if(d<20||p>2||y>12||g<-4.5||g>10.7||Math.abs(l[f+10])>18)continue;let M=l[f+13]+d/2,A=3.42;l[f+5]=M-A,l[f+13]=(M+A)/2,h++}h&&(a.instanceMatrix.needsUpdate=!0)}}wall(t,e,n,i,s,r,o){let a=new Ct(new Zt(n-e,s-i),this.glass);a.position.set((e+n)/2,(i+s)/2,r),o.add(a)}front(t,e,n,i,s,r,o,a){let l=h=>gn+h;for(let h of[n,i])e.box(Gi,h,l(a/2),s,.1,a,.14);e.box(Gi,(n+i)/2,l(a-.05),s,i-n,.1,.14);for(let h of[-1,1]){let u=h<0?n:r+o/2,f=h<0?r-o/2:i;e.box(Gi,h<0?f:u,l(1.15),s,.09,2.3,.16).box(Gi,(u+f)/2,l(.05),s,f-u,.1,.12);let d=Math.max(1,Math.round((f-u)/1.5));for(let p=1;p<d;p++)e.box(Gi,u+(f-u)*p/d,l(a/2),s,.06,a,.1);this.wall(0,u,f,l(.1),l(a-.1),s,t)}e.box(Gi,r,l(2.28),s,o+.1,.12,.2),this.wall(0,r-o/2,r+o/2,l(2.34),l(a-.1),s,t)}entrance(t,e,n,i){let s=new Wt,r=e.z+qc,o=e.z+gp,a=d=>gn+d,l=2.75;this.front(t,s,e.x-4.4,e.x+4.4,r,e.x,2.2,2.5),this.front(t,s,e.x-4.4,e.x+4.4,o,e.x,2.2,2.5),s.lit(9211788,e.x,a(.005),(r+o)/2,8.8,.02,r-o).lit(15985369,e.x,a(l),(r+o)/2,8.8,.1,r-o+.2);for(let d of[-1,1])s.lit(so,e.x+d*4.45,a(l/2),(r+o)/2,.1,l,r-o).light("box",16773071,e.x+d*2.4,a(l-.07),(r+o)/2,1.8,.03,.16);s.box(3751998,e.x,a(.02),r+.62,2.3,.03,.9).box(3751998,e.x,a(.03),r-.75,2.3,.03,1.1);for(let d of[-1,1])s.lit(5982778,e.x+d*3.5,a(.25),(r+o)/2,.5,.5,.5).ball(6066002,e.x+d*3.5,a(.95),(r+o)/2,.75,.95,.75).ball(7185247,e.x+d*3.42,a(1.25),(r+o)/2+.08,.5,.6,.5);t.add(s.build(!1));let h=e.z+ml.z;i&&t.add(this.bake(i,new at().makeTranslation(e.x,gn,h).multiply(new at().makeScale(1,ml.k,1))));let u=new Wt;for(let d of[-1,1])u.lit(so,e.x+d*5.2,a(1.45),o-.06,1.7,2.9,.1);u.lit(so,e.x,a(2.72),o-.06,8.8,.45,.1),t.add(u.build(!1)),this.areas.push({x0:e.x-4.35,x1:e.x+4.35,z0:o,z1:r},{x0:e.x-5.85,x1:e.x+5.85,z0:h-5.35,z1:o}),this.add(t,{x:e.x,z:r,w:2.2,block:n,kind:"entrance"}),this.add(t,{x:e.x,z:o,w:2.2,block:n,kind:"lobby"});let f=(d,p,y,g)=>this.boxes.push({x:e.x+d,z:h+p,hx:y,hz:g});f(-5,.3,.85,2.5),f(-3.39,0,.6,.6),f(4.32,0,1.05,2.15),f(-4.29,-4.9,.4,.4),f(5.3,-3.45,.32,.32);for(let d of[-1,1])f(d*5.2,4.9,.35,.35),f(d*3.5,(r+o)/2-h,.3,.3);for(let d of[-1,1])this.boxes.push({x:e.x+d*3.57,z:e.z+13.37,hx:.12,hz:.12})}shop(t,e,n,i,s){let r=new Wt,o=e.x+n*mn.x,a=o-mn.hx,l=o+mn.hx,h=e.z+qc,u=e.z+mn.back,f=S=>gn+S,d=2.75,p=_p[i],y=Math.abs(e.x*7+n*13)+100,g=()=>(y=y*16807%2147483647)/2147483647;this.front(t,r,a,l,h,o,1.9,2.5);let M=(h+u)/2,A=h-u;r.lit(i==="cafe"?11106125:14276303,o,f(.005),M,mn.hx*2,.02,A).lit(16183782,o,f(d),M,mn.hx*2,.1,A+.2).lit(i==="cafe"?14268817:15789023,o,f(d/2),u,mn.hx*2,d,.1);for(let S of[-1,1])r.lit(so,o+S*mn.hx,f(d/2),M,.1,d,A);for(let S of[-1.6,.2,2])for(let L of[-1,1])r.light("box",16774102,o+L*1.3,f(d-.07),M+S,1.2,.03,.16);r.box(3751998,o,f(.02),h+.5,1.9,.03,.7).box(12038823,o,.1,e.z+11.78,2.6,.2,.56);let R=(S,L,D,z)=>this.boxes.push({x:S,z:L,hx:D,hz:z}),T=(S,L,D,z)=>{for(let W=0;W<4;W++){let q=.35+W*.5;r.lit(10124119,S,f(q),L,.42,.04,D);for(let Z=-D/2+.12;Z<D/2-.1;){let j=.12+g()*.14,O=.16+g()*.22;r.lit(p[Math.floor(g()*p.length)],S,f(q+.02+O/2),L+Z+j/2,.26,O,j*.9),Z+=j+.03}}r.lit(8217155,S+z*.2,f(1.1),L,.04,2.2,D),R(S,L,.24,D/2)};if(i==="cafe"){for(let[S,L]of[[-1.7,1.5],[1.7,1.5],[-1.7,-.5],[1.7,-.5]]){r.lit(15326406,o+S,f(.74),M+L,.8,.05,.8).lit(3817278,o+S,f(.37),M+L,.08,.72,.08).lit(16777215,o+S+.15,f(.81),M+L,.09,.09,.09),R(o+S,M+L,.42,.42);for(let D of[-1,1])r.lit(6044452,o+S,f(.45),M+L+D*.66,.42,.06,.42).lit(6044452,o+S,f(.75),M+L+D*.85,.42,.6,.05).lit(3811868,o+S,f(.22),M+L+D*.66,.34,.42,.34),R(o+S,M+L+D*.7,.2,.22)}for(let S=0;S<9;S++)r.lit(p[S%p.length],o-2+S*.5,f(1.75),u+.22,.22,.26,.2);r.lit(8215098,o,f(1.6),u+.22,4.6,.04,.3).lit(2107178,o+1.1,f(1.28),u+1.25,.6,.42,.45)}else{if(T(a+.36,M-.1,A-1.4,-1),T(l-.36,M-.1,A-1.4,1),i==="food"){r.lit(9071173,o+1.2,f(.45),M+.2,1,.9,1.5);for(let S=0;S<24;S++)r.lit(p[S%p.length],o+.84+S%4*.24,f(.97),M-.4+Math.floor(S/4)*.24,.2,.14,.2);R(o+1.2,M+.2,.52,.77)}for(let S=0;S<12;S++)r.lit(p[S%p.length],o-2+S*.36,f(1.7+S%2*.42),u+.2,.26,.3,.2);r.lit(10124119,o,f(1.53),u+.2,4.6,.04,.3).lit(10124119,o,f(1.95),u+.2,4.6,.04,.3)}r.lit(i==="cafe"?6962980:i==="food"?3107658:1867641,o,f(.5),u+1.25,3.4,1,.6).lit(16052196,o,f(1.02),u+1.25,3.5,.05,.7).lit(2239020,o-.9,f(1.16),u+1.25,.36,.24,.3),R(o,u+1.25,1.75,.36),t.add(r.build(!1));let C=Re(5,.44,re(1024,90,(S,L,D)=>{S.fillStyle=yp[i],S.fillRect(0,0,L,D),S.fillStyle="#fff8ea",S.font="700 56px Onest, Arial, sans-serif",S.textBaseline="middle",S.fillText(s("shop."+i),30,D/2+3,640),S.font="500 32px Onest, Arial, sans-serif",S.globalAlpha=.85,S.textAlign="right",S.fillText(s("shop.example"),L-26,D/2+3,280)}),{basic:!0});C.position.set(o,3.02,e.z+11.07),C.userData.window=1,t.add(C),this.areas.push({x0:a+.05,x1:l-.05,z0:u+.05,z1:h}),this.add(t,{x:o,z:h,w:1.9,block:Ut.indexOf(e),kind:"shop",shop:i})}add(t,e){let n=new gl(e,this.glass);t.add(n.group),this.doors.push(n)}bake(t,e){let n=new Map,i=new xt,s=new at;t.updateMatrixWorld(!0),t.traverse(a=>{if(!a.isMesh||!a.visible)return;let l=a.isInstancedMesh?a.count:1,h=a.material.map||null;for(let u=0;u<l;u++){if(a.isInstancedMesh?(a.getMatrixAt(u,s),s.premultiply(a.matrixWorld)):s.copy(a.matrixWorld),s.elements[14]>5.75||s.elements[13]>3.3&&Math.abs(s.elements[0])>11)continue;let f=a.geometry.uuid+(h?h.uuid:"")+(a.material.transparent?"t":"");n.has(f)||n.set(f,{o:a,map:h,list:[]}),n.get(f).list.push([e.clone().multiply(s),a.isInstancedMesh&&a.instanceColor?[a.instanceColor.getX(u),a.instanceColor.getY(u),a.instanceColor.getZ(u)]:a.material.color])}});let r=new Wt;r.lit(16247766,0,3.36,0,12,.08,12),n.forEach(({o:a,map:l,list:h})=>{let u=new ge(el(a.geometry),new At({map:l,vertexColors:!0,transparent:a.material.transparent,opacity:a.material.opacity,side:a.material.side}),h.length),f=new(this.Color||(this.Color=u.material.color.constructor));h.forEach(([d,p],y)=>{u.setMatrixAt(y,d),Array.isArray(p)?f.setRGB(...p):f.copy(p),u.setColorAt(y,f)}),u.frustumCulled=!1,i.add(u)});let o=r.build(!1);return o.applyMatrix4(e),i.add(o),i}y(t,e){for(let n of Ut){let i=Math.abs(t-n.x),s=e-n.z;if(i>14||s>12.8||s<-4)continue;let r=Math.abs(i-mn.x)<1.3;if(s<11.35)return gn;if(i<5)return gn*Math.min(1,Math.max(0,(12.75-s)/1.2));if(r)return gn*Math.min(1,Math.max(0,(12.1-s)/.7))}return 0}free(t,e,n){if(!Ut.find(s=>Math.abs(t-s.x)<14.5+n&&Math.abs(e-s.z)<11.2+n))return null;for(let s of this.doors)if(Math.abs(t-s.x)<s.w/2-n*.75){let r=s.kind==="lobby"?.5:1.1;if(e>s.z-.5&&e<s.z+r&&(s.pass||Math.abs(e-s.z)>n+.05))return!0}return this.areas.some(s=>t>s.x0+n&&t<s.x1-n&&e>s.z0+n&&e<s.z1-n)}roomAt(t,e){let n=this.areas.findIndex(i=>t>i.x0&&t<i.x1&&e>i.z0&&e<i.z1);return n<0?null:n}exitAt(t,e){for(let n=0;n<Ut.length;n++){let i=t-Ut[n].x,s=e-Ut[n].z-ml.z;if(s<-3.7&&s>-6&&Math.abs(i)<2.7)return{block:n,kind:"lift"};if(s<-4&&s>-6&&i>=2.7&&i<5.9)return{block:n,kind:"stairs"}}return null}update(t,e,n,i){this.parts.forEach((r,o)=>{r.visible=!this.towers[o]||this.towers[o].visible});for(let r of this.doors)r.update(t,e);let s=null;if(n)for(let r of this.doors){let o=Math.hypot(n.x-r.x,n.z-r.z);r.kind!=="lobby"&&o<5&&(!s||o<s.e)&&(s={d:r,e:o,out:n.z<r.z})}if(this.hintMesh.visible=!!s&&s.e>.9,this.hintMesh.visible){this.hintMesh.position.set(s.d.x,gn+2.29,s.d.z+(s.out?-.14:.14)),this.hintMesh.rotation.y=s.out?Math.PI:0;let r=s.out?this.hintOut:this.hintIn;this.hintMesh.material.map!==r&&(this.hintMesh.material.map=r)}}state(){return this.doors.map(t=>({block:"ABC"[t.block],kind:t.kind,shop:t.shop||null,x:+t.x.toFixed(2),z:+t.z.toFixed(2),open:+t.open.toFixed(2)}))}};var xl="/img/rich/models/",vp=["sonata","hiace","bus","tucson","octavia","vestasw"];async function Mp(c){let{scene:t,camera:e,mobile:n,reduced:i,t:s}=c,r=new xt;r.name="city",t.add(r);let o=new Vr;o.setMeshoptDecoder(ye),o.register(m=>(m.textureLoader=new ni(m.options.manager),{name:"img-textures"}));let a=!1,l={n:0},h=async m=>{let x=await fetch(xl+m);if(!x.ok)throw new Error(m+" "+x.status);let b=await x.arrayBuffer();return l.n+=b.byteLength,o.parseAsync(b,xl)},u=Ut.map((m,x)=>c.tour(x)),f=c.amenities(),d={field:f.includes("football_field"),play:f.includes("playground")},p=u.map((m,x)=>m&&m.parkingUnderground===!0&&m.parkingEntranceSide?Object.assign({i:x,side:m.parkingEntranceSide},Xr(x,m.parkingEntranceSide)):null).filter(Boolean),y=Ut.filter((m,x)=>u[x]&&u[x].groundFloorCommercial===!0),g=p.map(m=>{let x=m.len+3;return{x:m.x+m.dx*x/2-m.dx,z:m.z+m.dz*x/2-m.dz,hx:m.dx?x/2:$e/2+1,hz:m.dz?x/2:$e/2+1}});d.field&&g.push({...gt,hx:gt.hx+1.4,hz:gt.hz+1.2}),d.play&&g.push({...Et,hx:Et.hx+1,hz:Et.hz+1}),g.push({x:Ft.x,z:Ft.z,hx:4,hz:2.2}),c.clear(g);let M=Uc(p,s);r.add(M.group),d.field&&r.add(Dc()),d.play&&r.add(Nc());let A=new ro({scene:t,t:s,lobby:c.lobby||(()=>null),shops:Ut.map((m,x)=>x).filter(m=>y.includes(Ut[m]))});r.add(A.group);let R=new qr,T=[],C=new We(.1,10,8);for(let m of M.lamps){let x=(E,P,F,G)=>{let U=new Ct(C,new At);return U.position.set(E,P,F),U.userData.c=new lt(G),r.add(U),T.push(U),U},b=m.x+(m.car>0?.13:-.13);["#ff2a1c","#ffb21a","#27e06a"].forEach((E,P)=>x(b,3.38-P*.28,m.z,E).userData.car=["red","yellow","green"][P]),x(m.x,2.36,m.z+m.walk*.1,"#ff2a1c").userData.walk=!1,x(m.x,2.13,m.z+m.walk*.1,"#27e06a").userData.walk=!0}let S={sonata:["#e9eaec","#17191c","#8c9298","#233a5e","#7c1f22","#b9b4a6"],hiace:["#f1f1ee","#e9edf0","#dfe3e0"],bus:["#2f7d5b","#2b6aa3"],elantra:["#e9eaec","#8c9298","#233a5e","#17191c"],tucson:["#f1f1ee","#5a6066","#1f3d63","#7c1f22"],octavia:["#e9eaec","#2c3a33","#8c9298","#17191c"],vesta:["#f1f1ee","#8c9298","#7c1f22"],vestasw:["#b9b4a6","#e9eaec","#4d5b50","#233a5e"],volvo:["#dfe3e0","#6d7f8c","#c9b98e"]},L=[],D=Fc(),z=new xt;r.add(z);let W=new Yr({ramps:p,lights:R}),q=n?"-low":"",Z={},j=re(64,64,m=>{let x=m.createRadialGradient(32,32,4,32,32,32);x.addColorStop(0,"rgba(0,0,0,.62)"),x.addColorStop(.6,"rgba(0,0,0,.42)"),x.addColorStop(1,"rgba(0,0,0,0)"),m.fillStyle=x,m.fillRect(0,0,64,64)}),O=new Zt(1,1);O.rotateX(-Math.PI/2);let V=new At({map:j,transparent:!0,depthWrite:!1}),et=new At({map:D,transparent:!0,depthWrite:!1,blending:Fr,opacity:0}),Y=re(128,48,(m,x,b)=>{m.fillStyle="#ffd23c",m.fillRect(0,0,x,b),m.fillStyle="#141414",m.font="800 34px Onest, Arial, sans-serif",m.textAlign="center",m.textBaseline="middle",m.fillText(s("city.taxi"),x/2,b/2+2)}),J={},dt=re(512,80,(m,x,b)=>{m.fillStyle="#16211f",m.fillRect(0,0,x,b),m.fillStyle="#ffd98a",m.font="800 52px Onest, Arial, sans-serif",m.textAlign="center",m.textBaseline="middle",m.fillText(s("city.minibus"),x/2,b/2+3,x-30)});function rt(m,x,b,E){let P=Z[m].scene.clone(!0),F=[],G=new ie().setFromObject(P),U=G.getSize(new I),X=new xt,nt=null,B=null;P.traverse(H=>{var Q;if(/^wheel_/.test(H.name)&&(H.rotation.order="YXZ",F.push({node:H,front:H.name[6]==="f"})),!H.isMesh)return;H.castShadow=!1;let $=H.material.name;$==="paint"?H.material=J[Q=m+x]||(J[Q]=Object.assign(H.material.clone(),{color:new lt(x),roughness:.3,metalness:.15})):$==="rear"?H.material=nt||(nt=H.material.clone()):$==="front"&&(H.material=B||(B=H.material.clone()))}),X.add(P);let K=new Ct(O,V);K.scale.set(U.x*1.35,1,U.z*1.14),K.position.y=.025,K.renderOrder=1,X.add(K);let ot=new Ct(O,et);ot.scale.set(4.4,1,10),ot.position.set(0,.05,U.z/2+4.4),ot.renderOrder=2,X.add(ot);let it=(H,$)=>[-1,1].map(Q=>{let ct=new Ct(new Zt(.55,.4),new At({map:D,color:$,transparent:!0,depthWrite:!1,blending:Fr,opacity:0}));return ct.position.set(Q*U.x*.36,U.y*.42,H),H<0&&(ct.rotation.y=Math.PI),X.add(ct),ct}),mt=it(U.z/2+.03,"#fff3d8"),k=it(-U.z/2-.03,"#ff2a1a");if(b){let H=new Wt,$=new xt;H.box(1710618,0,0,0,.62,.05,.24),$.add(H.build(!1));for(let Q of[0,Math.PI]){let ct=Re(.56,.2,Y,{basic:!0});ct.rotation.y=Q,ct.position.set(0,.13,Q?-.08:.08),$.add(ct)}$.position.set(0,U.y+.02,-.15),X.add($)}if(m==="hiace"){let H=Re(.95,.15,dt,{basic:!0});H.position.set(0,U.y*.885,U.z*.318),H.rotation.x=-.55,X.add(H)}return(E||z).add(X),{outer:X,wheels:F,length:U.z,half:U.x/2,mats:{rear:nt,front:B},head:mt,tail:k}}let ut=Promise.all((n?vp:Object.keys(S)).map(async m=>{Z[m]=await h("car-"+m+q+".glb")})).then(()=>{if(a)return;let m={s:"sonata",t:"sonata",h:"hiace",b:"bus",e:"elantra",u:"tucson",o:"octavia",v:"vesta",w:"vestasw",x:"volvo"},x=n?["b0","u0","h0","t0","w0","o0"]:["b0","u0","v0","t0","h0","e0","o0","s0","x0","w1","u2","v1"];x.forEach((b,E)=>{let P=b[0]==="t",F=m[b[0]],G=rt(F,P?"#f4b81c":S[F][+b[1]],P),U=E%2?1:-1,X=F==="hiace"||F==="bus";W.add(G.outer,G.wheels,G.length,U,W.loops[U].length/Math.ceil(x.length/2)*(E>>1)+Math.random()*12+30,null),Object.assign(W.cars[W.cars.length-1],G,{transit:X,half:F==="bus"?1.3:1})}),i&&W.cars.forEach(b=>{b.v=0,W.place(b,.016)}),c.hideCars()}),St=c.trees.filter(([m,x])=>!g.some(b=>Math.abs(m-b.x)<b.hx&&Math.abs(x-b.z)<b.hz)).map(([m,x])=>({x:m,z:x,r:.28}));for(let m of[-1,1])for(let x=0;x<3;x++)St.push({x:m*(19+x*6),z:26.05,r:1.6});for(let m of M.lamps)St.push({x:m.x,z:m.z,r:.12});for(let m of[-1,1])for(let x of[16.3,24.3,32.3])St.push({x:m*12.2,z:x,r:.5},{x:m*13.8,z:x,r:.5});let Lt=[];for(let m of[-1,1])Lt.push({x:m*60,z:2,hx:4.5,hz:34.5},{x:m*20,z:-9,hx:4.5,hz:22},{x:m*41,z:-29,hx:14.5,hz:4.5},{x:m*26,z:20,hx:9,hz:4},{x:m*26,z:32,hx:9,hz:4},{x:m*49,z:20,hx:5.5,hz:4},{x:m*49,z:32,hx:5.5,hz:4},{x:m*6,z:1,hx:4,hz:5});let ue=new Kr({lawns:Lt,field:d.field,play:d.play,ramps:p,solid:St}),$t=[{x:Ft.x,z:Ft.z-.55,hx:2.1,hz:.1}];if(d.field){$t.push({x:gt.x,z:gt.z-gt.hz-.2,hx:gt.hx,hz:.08});for(let m of[-1,1])$t.push({x:gt.x+m*gt.hx*.6,z:gt.z+gt.hz+.2,hx:gt.hx*.4,hz:.08},{x:gt.x+m*gt.hx,z:gt.z,hx:.08,hz:gt.hz})}d.play&&$t.push({x:Et.x-6.5,z:Et.z-2.5,hx:.95,hz:.95});for(let m of p)for(let x of[-1,1])$t.push({x:m.x+m.dx*m.len/2+Math.abs(m.dz)*x*($e/2+.15),z:m.z+m.dz*m.len/2+Math.abs(m.dx)*x*($e/2+.15),hx:m.dx?m.len/2:.2,hz:m.dz?m.len/2:.2});let Ot=[],ke={},vt=null,fe=null,Ie=null,ai=(async()=>{let m=await(await fetch(xl+"people.json")).json();if(a)return;let x=n?m.filter(k=>k.phone):m,b={};if(await Promise.all(x.map(async k=>{b[k.id]=await h(k.id+q+".glb")})),a)return;let E=x.filter(k=>!k.child),P=x.filter(k=>k.child),F=0,G=0,U=[[1,1,1],[.95,.62,.5],[.55,.72,.95],[.62,.85,.6],[.9,.82,.55],[.6,.55,.62]],X={},nt=k=>H=>{let $=H.clone();return $.onBeforeCompile=Q=>{Q.uniforms.cloth={value:new lt().setRGB(...k)},Q.fragmentShader=`uniform vec3 cloth;
`+Q.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
 if(vMapUv.x<.5&&vMapUv.y>.5)diffuseColor.rgb*=cloth;`)},$.customProgramCacheKey=()=>"cloth",$},B=k=>{let H=X[k.id]=(X[k.id]??-1)+1,$=new Jr(b[k.id],Object.assign({},k,{tint:nt(U[H%U.length])}));r.add($.obj),Ot.push($);let Q=new Ct(O,V);return Q.scale.set(.62*k.height/1.7,1,.62*k.height/1.7),Q.position.y=.03,Q.renderOrder=1,$.obj.add(Q),$.still=i,$},K=()=>B(E[F++%E.length]),ot=()=>B(P[G++%P.length]);vt=new $r({rooms:A,nav:ue,lights:R,shops:y.length>0,visitor:()=>Mt.on?Mt:null,busy:k=>W.onZebra(k),bus:()=>{let k=W.atStop();if(!k)return null;let H=k.obj.position;return{x:H.x-(k.length>8?.35:.4),z:H.z-k.half-.15,left:k.stand}}});let it=n?{walk:6,ball:4,play:2,sit:1,pram:1}:{walk:17,ball:8,play:5,sit:4,pram:2};for(let k=0;k<it.walk;k++){let H=vt.add(K());k<(n?1:3)&&(H.at=H.to=vt.places.find($=>$.kind==="stop"),H.x=H.at.x-1.1+k*.9,H.z=H.at.z+k%2*.5,H.yaw=0,H.waits=60+k*20)}for(let k=0;k<it.pram;k++)vt.add(K(),{push:!0}).obj.add(Wi());let mt=d.play?[[Et.x-8.5,Et.z+7.1,Math.PI],[Et.x+1.5,Et.z+7.1,Math.PI],[-18,42.9,Math.PI],[Ft.x,Ft.z,0]]:[[-18,42.9,Math.PI],[Ft.x,Ft.z,0],[18,42.9,Math.PI],[-52,42.9,Math.PI]];for(let k=0;k<it.sit;k++){let H=K(),[$,Q,ct]=mt[k];H.sit=!0,H.x=$+.35,H.z=Q+Math.cos(ct)*.02,H.y=k<2&&d.play?.1:.06,H.yaw=ct,H.play(k%2?"Sitting_Talking_Loop":"Sitting_Idle_Loop"),H.obj.children[H.obj.children.length-1].visible=!1}if(d.field){let k=new Ct(new We(.11,18,12),new ze({map:re(128,64,$=>{$.fillStyle="#fafafa",$.fillRect(0,0,128,64),$.fillStyle="#1b1b1b";for(let Q=0;Q<12;Q++)$.beginPath(),$.arc(Q*37%128,Q*23%64,6,0,7),$.fill()}),roughness:.6}));r.add(k),ke.ball=k;let H=[];for(let $=0;$<it.ball;$++)H.push(ot());fe=new jr(H,k)}if(d.play){let k=[-1.1,1.1].map($=>{let Q=new xt,ct=new Wt;Q.position.set(5.5+$,2.5,-4.2);for(let ae of[-.24,.24])ct.cyl(5857375,ae,-.98,0,.025,1.95,.025);ct.box(3095098,0,-1.95,0,.56,.05,.26),Q.add(ct.build(!1));let Gt=new xt;return Gt.position.set(Et.x,0,Et.z),Gt.add(Q),r.add(Gt),Q}),H=[];for(let $=0;$<it.play;$++)H.push(ot());Ie=new Qr(H,k),Ie.still=i}W.people=null,c.hidePeople(),i&&li(.4,!0)})().catch(m=>{ke.error=String(m)});function Wi(){let m=new Wt,x=new xt;m.box(2837594,0,.66,.72,.42,.26,.72).box(2375756,0,.93,.98,.42,.36,.26,0,.5).cyl(10134949,0,.98,.28,.03,.5,.03,0,0,Math.PI/2);for(let b of[-.2,.2]){m.box(10134949,b,.66,.5,.03,.03,.8,0,.7).box(10134949,b,.36,.72,.03,.03,.75,0,-.5);for(let E of[.42,1.02])m.cyl(1842976,b*1.1,.12,E,.24,.05,.24,0,0,Math.PI/2)}return x.add(m.build(!1)),x}let xn=c.ui,Mt=new to({rooms:A,camera:e,canvas:c.canvas,circles:St,boxes:$t,cars:()=>W.cars,pad:xn.pad,still:i,onchange:m=>{c.walking(m),xn.change(m)},ondoor:m=>xn.door(m),enter:m=>{let x=Mt.exit;Mt.stop(),x&&c.enterFrom(x.block,x.kind)}});$t.push(...A.boxes);let _n=0,Ve=[],Qe=m=>(vt?vt.onZebra(m):!1)||Mt.on&&Math.abs(Mt.x)<3&&Math.abs(Mt.z*m-51)<7,Un=[];r.traverse(m=>{m.userData.window&&Un.push(m.material)});function li(m,x){let b=c.night();for(let E of T){let P=E.userData,F=P.car?P.car===R.cars:P.walk===R.walk;E.material.color.copy(P.c).multiplyScalar(F?1:.13)}et.opacity=.75*b;for(let E of W.cars)E.head.forEach(P=>{P.material.opacity=Math.max(0,b*1.2-.1)}),E.tail.forEach(P=>{P.material.opacity=Math.max(b*.5,E.brake?.95:0)}),E.mats.rear&&E.mats.rear.emissive.setRGB(b*.35+E.brake*.9,.01,.01),E.mats.front&&E.mats.front.emissive.setScalar(.1+b*1.4);for(let E of Un)E.color.setScalar(.92-.12*b);if(Ve.length=0,Mt.on&&Ve.push({x:Mt.x,z:Mt.z,near:1.6}),vt)for(let E of vt.list)!E.hidden&&E.phase&&Ve.push({x:E.x,z:E.z,near:2.1});if(A.update(m,Ve,Mt.on?Mt:null),!(i&&!x)){_n+=m,R.update(m),i||W.update(m,Qe),vt&&vt.update(m),fe&&fe.update(m),Ie&&Ie.update(m,_n);for(let E of Ot)E.obj.visible&&E.draw(m,e.position)}}let Pe=0,Fn=0,On=0,He=0,v={cars:0,people:0};function _(){He++;let m=He===1?.55:.25,x=E=>{r.remove(E),z.remove(E)};if(vt)for(let E of vt.list.splice(Math.max(4,Math.round(vt.list.length*m))))x(E.obj),Ot.splice(Ot.indexOf(E),1),E.mixer.stopAllAction();let b=W.cars;for(let E=b.length-1;E>=0&&b.length>Math.max(4,Math.round(v.cars*m));E--)!b[E].plan&&b[E].wish==null&&!b[E].stand&&(x(b[E].obj),b.splice(E,1))}function w(){let m=performance.now(),x=m-Pe;Pe=m,!(i||c.quality==="high"||He>1||!Ot.length||x>2e3||document.hidden)&&(v.cars=Math.max(v.cars,W.cars.length),v.people=Math.max(v.people,Ot.length),On++,x>60&&Fn++,On>=40&&(Fn>28&&_(),On=Fn=0))}return{root:r,walk:Mt,traffic:W,people:()=>vt,ready:Promise.all([ut,ai]),frame(m,x){a||(x&&w(),m=Math.min(m,.1),li(m),Mt.on&&Mt.update(m))},garage:m=>Z.sonata&&Z.hiace&&!a?Xc({makeCar:rt,paints:S,t:s,kinds:Object.keys(Z).filter(x=>x!=="bus"&&x!=="hiace")},Object.assign({phone:n,still:i},m)):null,rooms:A,startWalk(m){let x=Ut[m]||Ut[1];Mt.start(x.x,x.z+18.6,0)},state:()=>({cars:W.cars.length,people:Ot.length,placed:{cars:Math.max(v.cars,W.cars.length),people:Math.max(v.people,Ot.length)},level:He,shown:Ot.filter(m=>m.obj.visible).length,football:!!r.getObjectByName("football"),playground:!!r.getObjectByName("playground"),shops:y.map(m=>m.code),ramps:p.map(m=>({block:Ut[m.i].code,side:m.side,x:m.x,z:m.z})),goals:fe&&fe.goals||0,visits:W.cars.reduce((m,x)=>m+x.visits,0),transit:W.cars.filter(m=>m.transit).length,riding:vt?vt.list.filter(m=>m.riding).length:0,modelBytes:l.n,walking:Mt.on,at:Mt.on?{x:Mt.x,z:Mt.z,y:e.position.y,yaw:Mt.yaw}:null,lights:R.cars,error:ke.error||null}),dispose(){a=!0,Mt.dispose(),t.remove(r),r.traverse(m=>{m.geometry&&m.geometry.dispose();let x=m.material;x&&(Array.isArray(x)?x:[x]).forEach(b=>{b.map&&b.map.dispose(),b.dispose()}),m.skeleton&&m.skeleton.dispose()})}}}window.RichCity={start:Mp,makeFlat:Vc};})();
