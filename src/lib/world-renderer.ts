const vertex = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * .5 + .5;
  gl_Position = vec4(a_position, 0., 1.);
}`;

const fragment = `
precision mediump float;
varying vec2 v_uv;
uniform sampler2D u_from;
uniform sampler2D u_to;
uniform vec2 u_fromSize;
uniform vec2 u_toSize;
uniform vec2 u_resolution;
uniform float u_mix;
uniform float u_time;
uniform float u_fromMode;
uniform float u_toMode;
uniform float u_direction;
uniform vec3 u_tint;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i=floor(p), f=fract(p);
  vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);
}
vec2 fitUV(vec2 uv, vec2 size, float mode) {
  float source = size.x / max(1., size.y);
  float screen = u_resolution.x / max(1.,u_resolution.y);
  vec2 fit = vec2(min(1.,screen/source),min(1.,source/screen));
  // The wide finale uses contain so the glass, rim and external splash fit.
  if(mode > 1.5) fit = vec2(max(1.,screen/source),max(1.,source/screen));
  return (uv-.5)*fit+.5;
}
vec3 sampleShot(sampler2D tex, vec2 uv, vec2 size, float mode) {
  vec2 p=fitUV(uv,size,mode);
  if(mode>1.5 && (p.x<0. || p.x>1. || p.y<0. || p.y>1.)) return vec3(.024,.014,.020);
  vec3 c=texture2D(tex,clamp(p,0.,1.)).rgb;
  if(mode>.5 && mode<1.5) {
    // The production footage remains present beneath a moving, translucent
    // wine-toned field. Bottle art sits in the same scene as an HTML overlay.
    float wave=noise(uv*3.+vec2(u_time*.04,-u_time*.035));
    float glow=exp(-4.*length((uv-vec2(.70,.50))*vec2(1.,.75)));
    c=mix(c*.14, u_tint*(.17+glow*.90+wave*.09),.84);
  }
  return c;
}
void main() {
  vec2 uv=v_uv;
  float t=u_mix;
  float peak=sin(t*3.14159265);
  vec2 aspect=vec2(u_resolution.x/u_resolution.y,1.);
  vec2 q=(uv-.5)*aspect;
  float n=noise(uv*5.+vec2(t*.8,-t*.7));
  // The edge advances through the frame as a distorted liquid front.
  // Alternating radial and directional reveals are continuous at endpoints.
  float radial=length((uv-vec2(.66,.57))*vec2(1.1,.85));
  float directional=mix(uv.x,1.-uv.y,step(.5,u_direction));
  float field=mix(directional,radial,step(1.5,u_direction))+(n-.5)*.28;
  float edge=mix(-.20,1.35,t);
  float boundary=1.-smoothstep(edge-.10,edge+.10,field);
  if(t<=0.) boundary=0.;
  if(t>=1.) boundary=1.;
  vec2 flow=vec2(sin(uv.y*9.+n*3.+t*5.),cos(uv.x*8.+n*4.-t*4.))*.052*peak;
  vec2 fromUV=.5+(uv-.5)*(1.-.16*peak)+flow;
  vec2 toUV=.5+(uv-.5)*(1.+.12*peak)-flow*.65;
  vec3 a=sampleShot(u_from,fromUV,u_fromSize,u_fromMode);
  vec3 b=sampleShot(u_to,toUV,u_toSize,u_toMode);
  vec3 col=mix(a,b,boundary);
  float seam=exp(-abs(field-edge)*22.)*peak;
  col=mix(col,col*vec3(.76,.31,.43)+vec3(.06,.012,.026),seam*.65);
  float vignette=1.-.22*smoothstep(.25,.86,length(q));
  col*=vignette;
  gl_FragColor=vec4(col,1.);
}`;

export type VideoSource = HTMLVideoElement | HTMLImageElement;
type Slot = { texture: WebGLTexture; source: VideoSource | null; time: number; width: number; height: number };

function compile(gl: WebGLRenderingContext, type: number, code: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Unable to allocate shader");
  gl.shaderSource(shader, code);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(message || "Shader compilation failed");
  }
  return shader;
}

export function createWorldRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) throw new Error("WebGL unavailable");
  const vs = compile(gl, gl.VERTEX_SHADER, vertex);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragment);
  const program = gl.createProgram();
  if (!program) throw new Error("Unable to allocate rendering program");
  gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
  gl.deleteShader(vs); gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || "Shader link failed");
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "a_position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const loc = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    from:loc("u_from"), to:loc("u_to"), fromSize:loc("u_fromSize"), toSize:loc("u_toSize"),
    resolution:loc("u_resolution"), mix:loc("u_mix"), time:loc("u_time"),
    fromMode:loc("u_fromMode"), toMode:loc("u_toMode"), direction:loc("u_direction"), tint:loc("u_tint"),
  };
  function createSlot(unit: number): Slot {
    const texture = gl!.createTexture();
    if (!texture) throw new Error("Unable to allocate video texture");
    gl!.activeTexture(gl!.TEXTURE0+unit); gl!.bindTexture(gl!.TEXTURE_2D, texture);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.LINEAR);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
    gl!.texImage2D(gl!.TEXTURE_2D,0,gl!.RGBA,1,1,0,gl!.RGBA,gl!.UNSIGNED_BYTE,new Uint8Array([20,10,14,255]));
    return {texture,source:null,time:-1,width:1,height:1};
  }
  const slots=[createSlot(0),createSlot(1)];
  gl.uniform1i(uniforms.from,0); gl.uniform1i(uniforms.to,1);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  function upload(slot: Slot, unit: number, source: VideoSource | null) {
    if (!source) return;
    const isVideo = source instanceof HTMLVideoElement;
    const width = isVideo ? source.videoWidth : source.naturalWidth;
    const height = isVideo ? source.videoHeight : source.naturalHeight;
    const time = isVideo ? source.currentTime : 0;
    if (!width || !height || (isVideo && source.readyState < 2)) return;
    if (slot.source === source && slot.time === time) return;
    gl!.activeTexture(gl!.TEXTURE0+unit); gl!.bindTexture(gl!.TEXTURE_2D,slot.texture);
    gl!.texImage2D(gl!.TEXTURE_2D,0,gl!.RGBA,gl!.RGBA,gl!.UNSIGNED_BYTE,source);
    slot.source=source; slot.time=time; slot.width=width; slot.height=height;
  }
  return {
    draw(from: VideoSource | null, to: VideoSource | null, mix: number, time: number, fromMode: number, toMode: number, direction: number, tint: readonly [number,number,number]) {
      const dpr=Math.min(window.devicePixelRatio || 1,1.5);
      const width=Math.max(1,Math.min(1920,Math.round(canvas.clientWidth*dpr)));
      const height=Math.max(1,Math.min(1920,Math.round(canvas.clientHeight*dpr)));
      if(canvas.width!==width || canvas.height!==height) { canvas.width=width;canvas.height=height; }
      gl.viewport(0,0,width,height);
      upload(slots[0],0,from);upload(slots[1],1,to || from);
      gl.uniform2f(uniforms.fromSize,slots[0].width,slots[0].height);
      gl.uniform2f(uniforms.toSize,slots[1].width,slots[1].height);
      gl.uniform2f(uniforms.resolution,width,height);
      gl.uniform1f(uniforms.mix,mix);gl.uniform1f(uniforms.time,time);
      gl.uniform1f(uniforms.fromMode,fromMode);gl.uniform1f(uniforms.toMode,toMode);
      gl.uniform1f(uniforms.direction,direction);
      gl.uniform3f(uniforms.tint,...tint);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    },
    dispose() {
      slots.forEach(slot=>gl.deleteTexture(slot.texture));
      gl.deleteBuffer(buffer);gl.deleteProgram(program);
    },
  };
}
