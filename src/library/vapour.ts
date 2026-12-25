/* Turns the last picture of the film into vapour. The picture is taken once,
   then every spot of it loosens at its own moment, rises, blurs and thins out
   until only the page underneath is left. */

const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

const FRAG = `precision highp float;
uniform sampler2D film;uniform vec2 size,box;uniform float p,t;
float hash(vec2 v){v=fract(v*vec2(123.34,456.21));v+=dot(v,v+45.32);return fract(v.x*v.y);}
float noise(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 v){float s=0.,k=.5;for(int i=0;i<5;i++){s+=k*noise(v);v=mat2(1.6,1.2,-1.2,1.6)*v+3.1;k*=.5;}return s/.97;}
vec3 look(vec2 uv){vec2 c=(uv-.5)/box+.5;return texture2D(film,vec2(c.x,1.-c.y)).rgb;}
void main(){
 vec2 uv=gl_FragCoord.xy/size,q=gl_FragCoord.xy/min(size.x,size.y);
 float when=uv.y*.35+smoothstep(.22,.78,fbm(q*2.2-vec2(0.,t*.2)))*.65;
 float e=clamp((p*1.8-when)/.8,0.,1.);
 vec2 w=vec2(fbm(q*3.+vec2(t*.3,-t*.9)),fbm(q*3.+vec2(7.3,2.1-t*.9)))-.5;
 vec2 from=uv-vec2(w.x*.4,.2+w.y*.35)*e*e;
 vec3 c=look(from)*2.;
 for(int i=0;i<8;i++){float a=float(i)*.785;c+=look(from+vec2(cos(a)*size.y/size.x,sin(a))*e*.035);}
 c=mix(c/10.,vec3(.90,.91,.93),e*.75);
 float d=fbm(q*4.5+w*1.5-vec2(0.,t*1.1));
 float left=1.-smoothstep(d*.6,d*.6+.4,e);
 left*=left;
 gl_FragColor=vec4(c*left,left);
}`;

export type Vapour = {
  /** Keeps the picture the film shows now. False if the browser refuses. */
  take(video: HTMLVideoElement): boolean;
  /** `p` runs from 0, untouched, to 1, gone; `t` is seconds. */
  draw(p: number, t: number): void;
  end(): void;
};

/** Null where there is no WebGL. */
export function vapour(canvas: HTMLCanvasElement): Vapour | null {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, text);
    gl.compileShader(s);
    gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "a");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "a"), 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, v] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const [size, box, p, t] = [at("size"), at("box"), at("p"), at("t")];
  let shape = 16 / 9;

  return {
    take(video) {
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
        shape = video.videoWidth / video.videoHeight || shape;
        return gl.getError() === gl.NO_ERROR;
      } catch {
        return false;
      }
    },
    draw(progress, seconds) {
      const scale = Math.min(devicePixelRatio || 1, 1.5);
      const w = Math.round(innerWidth * scale);
      const h = Math.round(innerHeight * scale);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      // The film is fitted into the window; past its edge the edge goes on.
      const wide = w / h / shape;
      gl.uniform2f(size, w, h);
      gl.uniform2f(box, wide > 1 ? 1 / wide : 1, wide > 1 ? 1 : wide);
      gl.uniform1f(p, progress);
      gl.uniform1f(t, seconds);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    end() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
