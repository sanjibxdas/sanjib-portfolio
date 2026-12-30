// The fall through the black hole, between the first screen and Aphelion's window. Your scrolling drives it, so it goes both ways.
//   const F=fall(gl)
//   F.draw(W,H,{x,y,hole,deep,out,time,way})   on top of the galaxy, from G.over. hole: how large it is, out: how large the way out is, both in
//   pixels. deep: how much light falls with you, 0 to 1. way: how far you have fallen
const fall=(()=>{
const QUAD=`#version 300 es
void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(k,0,1);}`,
DARK=`#version 300 es
precision highp float;uniform vec4 V,C,D;out vec4 o;
float dice(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 tint(float h){return h<.16?vec3(1.,.55,.62):h<.52?vec3(.55,.70,1.):h<.72?vec3(1.,.80,.52):vec3(.95,.97,1.);}
// Stars that fall with you: long streaks along the walls, that come faster the closer they are.
vec3 rain(vec2 p,float r,float lanes,float speed,float seed){float a=atan(p.y,p.x)/6.2831853+.5+.10*log(r)+seed,lane=a*lanes,id=mod(floor(lane),lanes),h=dice(vec2(id,seed*91.)),z=(.30/r+D.y*speed*(.6+.8*h))*(.55+.9*h)+h*37.,cell=floor(z),f=fract(z),q=dice(vec2(id+7.3,mod(cell,512.)+seed*13.));
if(q>.40)return vec3(0);float wide=abs(fract(lane)-.5)*6.2831853*r/lanes*V.y,line=smoothstep(1.9*V.z+.6*V.z*r,0.,wide-.35*V.z),tail=pow(smoothstep(.25+q,.97,f),1.6)*smoothstep(1.,.985,f);return tint(dice(vec2(q*51.,id)))*line*tail*(.5+1.9*h*h);}
void main(){vec2 p=(gl_FragCoord.xy-C.xy)/V.y;float r=max(length(p),1e-4),e=1.6/V.y,H=C.z/V.y,X=C.w/V.y;vec3 k=vec3(0);float dark=1.-smoothstep(H-e,H+e,r);
float side=.74+.26*dot(p/r,normalize(vec2(-1.,.35)));
// Light that went around the hole and came back. It is thin, and it is the last thing you see before you are in.
if(H>.0005){float s=r/H,ring=s-1.03,t=.011+e/H*.7;k+=vec3(1.,.90,.76)*side*(exp(-ring*ring/(t*t))*1.1+smoothstep(.98,1.05,s)*exp(-(s-1.)*4.2)*.34*(1.-smoothstep(2.4,4.,s)))*(1.-smoothstep(.9,1.9,H));}
if(dark>0.&&D.x>0.){float far=smoothstep(.02,.20,r)*D.x,near=smoothstep(H,H*.55,r);vec3 q=rain(p,r,72.,1.,.13)+rain(p,r,140.,.7,.47)*.8+rain(p,r,38.,1.6,.81)+rain(p,r,96.,1.25,.29);
// Rings of bent light that come up from below and pass you.
float w=fract(.16/r+D.y*.55),b=exp(-pow((w-.5)*9.,2.))*smoothstep(.05,.45,r);q+=vec3(.42,.52,.95)*b*.11*(.6+.4*sin(atan(p.y,p.x)*3.+D.z*.7));
k+=q*far*near*dark;}
float cover=dark;
// The way out: another sky, first as a single star.
if(X>.0005){float s=r/X,open=1.-smoothstep(X-e*1.5,X+e*1.5,r);cover*=1.-open;k*=1.-open;float g=s-1.02,t=.013+e/X*.9;k+=vec3(.84,.91,1.)*(exp(-g*g/(t*t))*1.15+smoothstep(.97,1.04,s)*exp(-(s-1.)*3.4)*.30)*(1.-smoothstep(.5,1.5,X));}
k+=vec3(.90,.94,1.)*D.w*(exp(-r*r*2600.)*1.3+.0011/(r*r+.0012)*smoothstep(.7,.05,r));
o=vec4(k,max(cover,0.));}`;
return g=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,QUAD],[g.FRAGMENT_SHADER,DARK]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);g.attachShader(p,o)}g.linkProgram(p);const none=g.createVertexArray();let V=null,C,D;
// Compiled beside the page. Only the first picture asks if it worked, so the page never waits for it.
const look=()=>{const at=n=>g.getUniformLocation(p,n);if(!g.getProgramParameter(p,g.LINK_STATUS))console.error('fall',g.getProgramInfoLog(p));V=at('V');C=at('C');D=at('D')};
return{draw(W,H,{x,y,hole,deep,out,time,way,star}){if(!V)look();const w=g.drawingBufferWidth,h=g.drawingBufferHeight,k=w/W;g.useProgram(p);g.uniform4f(V,w,Math.min(w,h),k,0);g.uniform4f(C,x*k,h-y*k,hole*k,out*k);g.uniform4f(D,deep,way,time,star);g.bindVertexArray(none);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.drawArrays(g.TRIANGLES,0,3);g.bindVertexArray(null);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_COLOR)}}}})();
