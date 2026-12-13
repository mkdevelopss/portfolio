// Parametric surfaces in world space. Derivatives give a smooth normal for each vertex.
const vertex = `#version 300 es
in vec2 uv;
uniform vec3 rotation;
uniform int model;
out vec3 normal, point;
out vec2 surface;

vec3 shape(vec2 ab) {
  float a=ab.x, b=ab.y;
  if(model==2){
    vec3 path = vec3((2.+cos(3.*a))*cos(2.*a),(2.+cos(3.*a))*sin(2.*a),1.16*sin(3.*a));
    vec3 side=vec3(cos(2.*a),sin(2.*a),0.);
    vec3 tangent=normalize(2.*(2.+cos(3.*a))*vec3(-side.y,side.x,0.)-3.*sin(3.*a)*side+vec3(0.,0.,3.48*cos(3.*a)));
    vec3 up=normalize(cross(side,tangent));
    return (path+.54*(cos(b)*cross(tangent,up)+sin(b)*up))*.215;
  }
  float wave = model==0 ? 3. : 5.;
  float radius=.48+.07*cos(wave*a);
  float twist=b+2.*a;
  float tube=(model==0?.195:.124)+.035*cos(3.*b+a);
  float r=radius+tube*cos(twist);
  return vec3(r*cos(a),r*sin(a),tube*sin(twist)+.19*sin(wave*a));
}
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 rotate3(vec3 v){
  v.xy=turn(rotation.z)*v.xy;
  v.yz=turn(rotation.x)*v.yz;
  v.xz=turn(rotation.y)*v.xz;
  return v;
}
void main(){
  vec3 p=shape(uv);
  vec3 du=shape(uv+vec2(.001,0.))-shape(uv-vec2(.001,0.));
  vec3 dv=shape(uv+vec2(0.,.001))-shape(uv-vec2(0.,.001));
  normal=rotate3(normalize(cross(du,dv)));
  point=rotate3(p);
  surface=uv;
  float w=3.25-point.z;
  gl_Position=vec4(point.xy*3.22,-point.z,w);
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 normal, point;
in vec2 surface;
uniform float time;
out vec4 color;
void main(){
  vec3 v=normalize(vec3(0.,0.,3.25)-point);
  vec3 n=normalize(normal);
  vec3 r=reflect(-v,n);
  float edge=pow(1.-abs(dot(v,n)),2.);
  float phase=.5+.5*sin(4.*point.y+2.*point.x+1.6*r.x+time*.36);
  vec3 tint=mix(vec3(.12,.67,1.),vec3(.74,.29,1.),phase);
  vec3 base=mix(vec3(.017,.019,.078),tint,.12+.42*max(0.,dot(n,normalize(vec3(-.45,.6,.64)))));
  float strip=pow(max(0.,1.-abs(r.y-.48-.22*r.x)),13.);
  float kick=pow(max(0.,1.-abs(r.x+.65+.35*r.z)),19.);
  float key=pow(max(0.,dot(r,normalize(vec3(.68,.53,.47)))),34.);
  float filaments=pow(.5+.5*cos(surface.y*62.+surface.x*12.-time*1.2),6.);
  float bands=.6+.4*sin(surface.y*8.+surface.x*3.+time*.6);
  vec3 light=base+tint*(.52*filaments*bands+.77*edge+.48*kick);
  light+=vec3(.82,.95,1.)*(strip*.84+key+edge*.42);
  color=vec4(light*clamp(.85+point.z*.4,.48,1.2),1.);
}`;

export function createScene(canvas: OffscreenCanvas, compact = false) {
  const gl = canvas.getContext("webgl2", {alpha:true,antialias:!compact,depth:true});
  if (!gl) return null;
  const program=gl.createProgram()!;
  for (const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const) {
    const shader=gl.createShader(type)!;
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader) || "Shader failed");
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error("WebGL link failed");
  gl.useProgram(program);
  const points=[], indices=[];
  const rows=compact ? 104 : 192, cols=compact ? 36 : 64;
  for (let i=0;i<=rows;i++) for(let j=0;j<=cols;j++) {
    points.push(i*2*Math.PI/rows,j*2*Math.PI/cols);
    if(i<rows && j<cols) {
      const k=i*(cols+1)+j, next=k+cols+1;
      indices.push(k,next,k+1,k+1,next,next+1);
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
  const attr=gl.getAttribLocation(program,"uv");
  gl.enableVertexAttribArray(attr);
  gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  const model=gl.getUniformLocation(program,"model"), rotation=gl.getUniformLocation(program,"rotation"), clock=gl.getUniformLocation(program,"time");
  return (mode:number,time:number,tilt:number,yaw:number) => {
    if(gl.isContextLost()) throw Error("WebGL context lost");
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1i(model,mode);
    gl.uniform3f(rotation,.53+tilt+.23*Math.sin(time*.41),yaw+.32*Math.cos(time*.32),time*.21-.35);
    gl.uniform1f(clock,time);
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
  };
}
