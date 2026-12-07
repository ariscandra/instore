## Integrate the <MetallicPaint /> component from React Bits

You are helping integrate an open-source React component into an existing application.

### Component: MetallicPaint
### Variant: JavaScript + CSS


---

### Usage Example
```jsx
import MetallicPaint from './MetallicPaint';
import logo from './logo.svg';

<div style={{ width: '100%', height: 500 }}>
  <MetallicPaint imageSrc={logo} />
</div>

<div style={{ width: '100%', height: 300 }}>
  <MetallicPaint text="Liquid" color="#f2c46b" edgeBend={0.9}
  imageSrc="data:image/svg+xml,%3csvg%20width='66'%20height='61'%20viewBox='0%200%2066%2061'%20fill='none'%20xmlns='http://www.w3.org/2000/svg'%3e%3cpath%20d='M18.0848%200.699827C20.5925%20-0.578453%2023.3722%200.14341%2025.7342%201.42248L26.201%201.68518L28.3865%202.96252L25.8309%207.33264L23.6453%206.0553L23.283%205.85119C21.5316%204.90708%2020.6787%205.06004%2020.3836%205.21057L20.3817%205.21155C20.1228%205.34344%2019.5968%205.80659%2019.2869%207.36487C18.9841%208.88805%2018.986%2011.0439%2019.3943%2013.7545C19.6054%2015.1552%2019.9204%2016.6653%2020.3338%2018.2614C21.9774%2018.018%2023.689%2017.819%2025.4549%2017.6725C28.4107%2012.8954%2031.571%208.831%2034.617%205.83069C36.7918%203.68857%2039.0125%201.98408%2041.1561%200.994749C43.2006%200.0512081%2045.5741%20-0.409969%2047.7508%200.594359L47.9608%200.696898L47.9656%200.698851L48.2606%200.859984C49.699%201.69918%2050.629%203.04227%2051.1912%204.50451C51.7834%206.04494%2052.0256%207.8506%2052.035%209.75842L52.0477%2012.2897L46.9852%2012.3141L46.9725%209.78284L46.9608%209.22229C46.9131%207.95844%2046.7262%206.99874%2046.4656%206.32092C46.1778%205.57238%2045.8622%205.31125%2045.6668%205.20959L45.5486%205.16076C45.2242%205.05239%2044.5418%205.00832%2043.2781%205.59143C41.8669%206.24271%2040.1233%207.51293%2038.1697%209.43713C36.078%2011.4975%2033.8657%2014.1905%2031.6873%2017.3746C32.1306%2017.3684%2032.576%2017.3639%2033.0233%2017.3639C41.6065%2017.3639%2049.4833%2018.5194%2055.3016%2020.4586C58.1974%2021.4238%2060.7237%2022.6293%2062.5779%2024.0905C64.4036%2025.5291%2065.9295%2027.514%2065.9295%2030.0201C65.9294%2032.1798%2064.7858%2033.9609%2063.324%2035.3121C61.8627%2036.6629%2059.8763%2037.7914%2057.6141%2038.7252L55.2742%2039.691L53.3426%2035.0114L55.6824%2034.0455C57.6388%2033.2379%2059.0286%2032.3883%2059.8875%2031.5944C60.7456%2030.8011%2060.8669%2030.2702%2060.867%2030.0201C60.867%2029.7301%2060.6928%2029.051%2059.4442%2028.067C58.224%2027.1056%2056.3018%2026.1292%2053.701%2025.2623C48.5252%2023.5372%2041.2138%2022.4264%2033.0233%2022.4264C31.46%2022.4264%2029.9287%2022.4671%2028.4383%2022.5446C27.6932%2023.8362%2026.963%2025.1814%2026.2537%2026.5729C25.6648%2027.7282%2025.1132%2028.8782%2024.5945%2030.0143C24.9097%2030.7046%2025.2349%2031.401%2025.576%2032.0992L26.2576%2033.4635V33.4645L26.9617%2034.818C30.5125%2041.5074%2034.5262%2047.0142%2038.1697%2050.6031C40.123%2052.527%2041.8664%2053.7973%2043.2772%2054.4479C44.5406%2055.0304%2045.2232%2054.9853%2045.5477%2054.8766L45.6649%2054.8278C45.8961%2054.7093%2046.3335%2054.3382%2046.6512%2053.1383C46.9683%2051.9407%2047.0735%2050.2199%2046.8621%2047.9977C46.4674%2043.8493%2045.0199%2038.4491%2042.5613%2032.5592L42.0565%2031.3746L41.0457%2029.0543L45.6863%2027.0319L46.6971%2029.3531L47.2293%2030.5992C49.823%2036.8109%2051.4457%2042.7201%2051.9022%2047.5172C52.1446%2050.0655%2052.0727%2052.4438%2051.5457%2054.4342C51.0527%2056.2961%2050.0787%2058.0893%2048.325%2059.1393L47.9637%2059.3385L47.9617%2059.3395C45.7289%2060.4761%2043.2681%2060.018%2041.157%2059.0446C39.0131%2058.0559%2036.7917%2056.3526%2034.617%2054.2106C30.3517%2050.0093%2025.8639%2043.7193%2022.0281%2036.3053C20.7188%2039.9651%2019.833%2043.3625%2019.3934%2046.2838C18.9854%2048.9947%2018.9828%2051.1509%2019.2859%2052.6744C19.5575%2054.0388%2019.9949%2054.5641%2020.2733%2054.7623L20.3817%2054.8287L20.3836%2054.8307L20.4695%2054.8668C20.9521%2055.0413%2022.2592%2055.0383%2024.7557%2053.2682L26.8201%2051.8043L29.7488%2055.9342L27.6834%2057.3981C24.8248%2059.4249%2021.2397%2060.9513%2018.0818%2059.3395V59.3385C15.8504%2058.2008%2014.7747%2055.9417%2014.3211%2053.6627C13.8603%2051.3471%2013.9323%2048.5485%2014.3865%2045.5299C15.0692%2040.9935%2016.666%2035.6298%2019.0584%2030.0143C18.1942%2027.9857%2017.4368%2025.9889%2016.7859%2024.0533C15.1771%2024.4096%2013.6897%2024.8146%2012.3465%2025.2623C9.74542%2026.1293%207.82252%2027.1055%206.60236%2028.067C5.35373%2029.051%205.17951%2029.7301%205.1795%2030.0201C5.17963%2030.4717%205.67034%2031.6989%208.56036%2033.2106L10.8026%2034.3844L8.45685%2038.8697L6.21368%2037.6969C3.10335%2036.07%200.1171%2033.5647%200.117004%2030.0201C0.117008%2027.514%201.64294%2025.5291%203.46857%2024.0905C5.32277%2022.6293%207.8491%2021.4238%2010.7449%2020.4586C12.1623%2019.9862%2013.7024%2019.5612%2015.3445%2019.1871C14.9318%2017.5531%2014.6112%2015.9866%2014.3885%2014.5084C13.9338%2011.4906%2013.8608%208.69278%2014.3211%206.37756C14.7745%204.0976%2015.8512%201.83709%2018.0848%200.699827ZM22.0486%2020.5895C20.5508%2020.5895%2019.3358%2021.8035%2019.3358%2023.3014C19.3359%2024.7992%2020.5508%2026.0133%2022.0486%2026.0133C23.5463%2026.0131%2024.7604%2024.799%2024.7606%2023.3014C24.7606%2021.8037%2023.5463%2020.5897%2022.0486%2020.5895Z'%20fill='black'/%3e%3c/svg%3e"
/>
</div>
```

### Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| imageSrc | string | undefined | URL of the logo or image to paint. SVGs work best. Transparent pixels are left empty. |
| text | string | undefined | Text to paint instead of an image. Takes priority over imageSrc. |
| fontFamily | string | 'system-ui, sans-serif' | Font used for text. |
| fontWeight | number | 800 | Font weight used for text. |
| color | string | '#ffffff' | Tint of the metal. White keeps it chrome, warm tones turn it gold or copper. |
| backgroundColor | string | 'transparent' | Color behind the shape. By default the canvas is transparent. |
| density | number | 2 | How many reflection bands run across the shape. |
| softness | number | 0.1 | Softness of the reflection edges, from 0 for crisp chrome to 1 for brushed metal. |
| dispersion | number | 0.3 | Rainbow fringes where the reflections bend, from 0 to 1. |
| distortion | number | 0.07 | How much the reflections ripple as they flow, from 0 to 1. |
| edgeBend | number | 0.6 | How strongly the reflections bend around the edges of the shape, from 0 to 1. |
| angle | number | 70 | Direction the reflections flow in, in degrees. |
| speed | number | 1 | Speed of the flow. 0 freezes it. |
| scale | number | 0.6 | Size of the shape inside the canvas. |
| rotation | number | 0 | Rotation of the shape, in degrees. |
| mouseTilt | number | 0.5 | How much the reflections shift as the cursor moves, as if tilting the metal. |
| lightMode | boolean | false | Adds a soft dark rim and dims the brightest highlights so the shape reads on light pages. |
| intro | boolean | true | Pours the metal in from the outline on mount. |
| paused | boolean | false | Freezes the animation. |
| dpr | number | auto | Device pixel ratio cap. Renders at 2× or more for clean edges. |
| className | string | '' | Extra class names for the container. |
| style | CSSProperties | undefined | Inline styles for the container. |

### Full Component Source
```jsx
'use client';

import { useEffect, useRef } from 'react';
import './MetallicPaint.css';

const WORKING_SIZE = 512;
const MAX_SIDE = 2048;
const MAX_PIXELS = 2560 * 1600 * 2;
const STRIP_PIXELS = 1 << 18;
const RELAX_BUDGET = 1 << 21;

const VERTEX = `#version 300 es
layout(location = 0) in vec2 a_position;
uniform vec2 u_resolution;
uniform float u_imageAspect;
uniform float u_scale;
uniform float u_rotation;
out vec2 v_imageUV;

void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
  vec2 uv = a_position * 0.5;
  float r = u_rotation * 3.14159265358979323846 / 180.0;
  mat2 turn = mat2(cos(r), sin(r), -sin(r), cos(r));
  vec2 imageBox;
  imageBox.x = min(u_resolution.x / u_imageAspect, u_resolution.y) * u_imageAspect;
  imageBox.y = imageBox.x / u_imageAspect;
  v_imageUV = uv * (u_resolution / imageBox) / u_scale;
  v_imageUV.x *= u_imageAspect;
  v_imageUV = turn * v_imageUV;
  v_imageUV.x /= u_imageAspect;
  v_imageUV += 0.5;
  v_imageUV.y = 1.0 - v_imageUV.y;
}`;

const FRAGMENT = `#version 300 es
precision highp float;

uniform sampler2D u_image;
uniform vec2 u_resolution;
uniform float u_time;
uniform vec4 u_colorBack;
uniform vec4 u_colorTint;
uniform float u_softness;
uniform float u_repetition;
uniform float u_shiftRed;
uniform float u_shiftBlue;
uniform float u_distortion;
uniform float u_contour;
uniform float u_angle;
uniform vec2 u_tilt;
uniform float u_reveal;
uniform float u_light;

in vec2 v_imageUV;

out vec4 fragColor;

#define PI 3.14159265358979323846

vec2 rotate(vec2 uv, float th) {
  return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}

vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float getColorChanges(float c1, float c2, float stripe, vec3 w, float blur, float bump, float tint) {
  float ch = mix(c2, c1, smoothstep(0.0, 2.0 * blur, stripe));
  float border = w[0];
  ch = mix(ch, c2, smoothstep(border, border + 2.0 * blur, stripe));
  bump = smoothstep(0.2, 0.8, bump);
  border = w[0] + 0.4 * (1.0 - bump) * w[1];
  ch = mix(ch, c1, smoothstep(border, border + 2.0 * blur, stripe));
  border = w[0] + 0.5 * (1.0 - bump) * w[1];
  ch = mix(ch, c2, smoothstep(border, border + 2.0 * blur, stripe));
  border = w[0] + w[1];
  ch = mix(ch, c1, smoothstep(border, border + 2.0 * blur, stripe));
  float gradientT = (stripe - w[0] - w[1]) / w[2];
  float gradient = mix(c1, c2, smoothstep(0.0, 1.0, gradientT));
  ch = mix(ch, gradient, smoothstep(border, border + 0.5 * blur, stripe));
  ch = mix(ch, 1.0 - min(1.0, (1.0 - ch) / max(tint, 0.0001)), u_colorTint.a);
  return ch;
}

float getImgFrame(vec2 uv, float th) {
  float frame = 1.0;
  frame *= smoothstep(0.0, th, uv.y);
  frame *= 1.0 - smoothstep(1.0 - th, 1.0, uv.y);
  frame *= smoothstep(0.0, th, uv.x);
  frame *= 1.0 - smoothstep(1.0 - th, 1.0, uv.x);
  return frame;
}

float blurEdge3x3(sampler2D tex, vec2 uv, vec2 dudx, vec2 dudy, float radius, float centerSample) {
  vec2 texel = 1.0 / vec2(textureSize(tex, 0));
  vec2 r = radius * texel;
  float sum = 4.0 * centerSample;
  sum += 2.0 * textureGrad(tex, uv + vec2(0.0, -r.y), dudx, dudy).r;
  sum += 2.0 * textureGrad(tex, uv + vec2(0.0, r.y), dudx, dudy).r;
  sum += 2.0 * textureGrad(tex, uv + vec2(-r.x, 0.0), dudx, dudy).r;
  sum += 2.0 * textureGrad(tex, uv + vec2(r.x, 0.0), dudx, dudy).r;
  sum += textureGrad(tex, uv + vec2(-r.x, -r.y), dudx, dudy).r;
  sum += textureGrad(tex, uv + vec2(r.x, -r.y), dudx, dudy).r;
  sum += textureGrad(tex, uv + vec2(-r.x, r.y), dudx, dudy).r;
  sum += textureGrad(tex, uv + vec2(r.x, r.y), dudx, dudy).r;
  return sum / 16.0;
}

void main() {
  const float firstFrameOffset = 2.8;
  float t = 0.3 * (u_time + firstFrameOffset);

  vec2 uv = v_imageUV;
  vec2 dudx = dFdx(v_imageUV);
  vec2 dudy = dFdy(v_imageUV);
  vec4 img = textureGrad(u_image, uv, dudx, dudy);

  float cycleWidth = u_repetition;

  vec2 rotatedUV = uv - vec2(0.5);
  float angle = (-u_angle + 70.0) * PI / 180.0;
  float cosA = cos(angle);
  float sinA = sin(angle);
  rotatedUV = vec2(rotatedUV.x * cosA - rotatedUV.y * sinA, rotatedUV.x * sinA + rotatedUV.y * cosA) + vec2(0.5);

  float edge = blurEdge3x3(u_image, uv, dudx, dudy, 6.0, img.r);
  edge = pow(edge, 1.6);
  edge *= smoothstep(0.0, 0.4, u_contour);

  float opacity = img.g * getImgFrame(v_imageUV, 0.0);
  float depth = img.r;

  float diagBLtoTR = rotatedUV.x - rotatedUV.y;
  float diagTLtoBR = rotatedUV.x + rotatedUV.y;

  vec3 color1 = mix(vec3(0.98, 0.98, 1.0), vec3(0.9, 0.9, 0.93), u_light);
  vec3 color2 = vec3(0.1, 0.1, 0.1 + 0.1 * smoothstep(0.7, 1.3, diagTLtoBR));

  vec2 gradUV = uv - 0.5 - u_tilt * vec2(0.18, -0.12);
  float dist = length(gradUV + vec2(0.0, 0.2 * diagBLtoTR));
  gradUV = rotate(gradUV, (0.25 - 0.2 * diagBLtoTR) * PI);
  float direction = gradUV.x;

  float bump = pow(1.8 * dist, 1.2);
  bump = 1.0 - bump;
  bump *= pow(uv.y, 0.3);

  float thinStrip1 = 0.12 / cycleWidth * (1.0 - 0.4 * bump);
  float thinStrip2 = 0.07 / cycleWidth * (1.0 + 0.4 * bump);
  float wideStrip = 1.0 - thinStrip1 - thinStrip2;

  float noise = snoise(uv - t);
  edge += (1.0 - edge) * u_distortion * noise;

  direction += diagBLtoTR;
  direction -= 2.0 * noise * diagBLtoTR * (smoothstep(0.0, 1.0, edge) * (1.0 - smoothstep(0.0, 1.0, edge)));
  direction *= mix(1.0, 1.0 - edge, smoothstep(0.5, 1.0, u_contour));
  direction -= 1.7 * edge * smoothstep(0.5, 1.0, u_contour);
  direction += 0.2 * pow(u_contour, 4.0) * (1.0 - smoothstep(0.0, 1.0, edge));

  bump *= clamp(pow(uv.y, 0.1), 0.3, 1.0);
  direction *= 0.1 + (1.1 - edge) * bump;
  direction *= 0.4 + 0.6 * (1.0 - smoothstep(0.5, 1.0, edge));
  direction += 0.18 * (smoothstep(0.1, 0.2, uv.y) * (1.0 - smoothstep(0.2, 0.4, uv.y)));
  direction += 0.03 * (smoothstep(0.1, 0.2, 1.0 - uv.y) * (1.0 - smoothstep(0.2, 0.4, 1.0 - uv.y)));
  direction *= 0.5 + 0.5 * pow(uv.y, 2.0);
  direction *= cycleWidth;
  direction -= t + dot(u_tilt, vec2(0.35, 0.2));

  float colorDispersion = clamp(1.0 - bump, 0.0, 1.0);
  float dispersionRed = colorDispersion;
  dispersionRed += 0.03 * bump * noise;
  dispersionRed += 5.0 * (smoothstep(-0.1, 0.2, uv.y) * (1.0 - smoothstep(0.1, 0.5, uv.y))) * (smoothstep(0.4, 0.6, bump) * (1.0 - smoothstep(0.4, 1.0, bump)));
  dispersionRed -= diagBLtoTR;

  float dispersionBlue = colorDispersion * 1.3;
  dispersionBlue += (smoothstep(0.0, 0.4, uv.y) * (1.0 - smoothstep(0.1, 0.8, uv.y))) * (smoothstep(0.4, 0.6, bump) * (1.0 - smoothstep(0.4, 0.8, bump)));
  dispersionBlue -= 0.2 * edge;

  dispersionRed *= u_shiftRed / 20.0;
  dispersionBlue *= u_shiftBlue / 20.0;

  float softness = 0.05 * u_softness;
  float blur = softness + 0.5 * smoothstep(1.0, 10.0, u_repetition) * smoothstep(0.0, 1.0, edge);
  float smallCanvas = 1.0 - smoothstep(100.0, 500.0, min(u_resolution.x, u_resolution.y));
  blur += smallCanvas * smoothstep(0.0, 1.0, edge);
  float rExtraBlur = softness * (0.05 + 0.1 * (u_shiftRed / 20.0) * bump);
  float gExtraBlur = softness * 0.05 / max(0.001, abs(1.0 - diagBLtoTR));

  vec3 w = vec3(thinStrip1 * cycleWidth, thinStrip2 * cycleWidth, wideStrip);
  w[1] -= 0.02 * smoothstep(0.0, 1.0, edge + bump);
  float stripeR = fract(direction + dispersionRed);
  float r = getColorChanges(color1.r, color2.r, stripeR, w, blur + fwidth(stripeR) + rExtraBlur, bump, u_colorTint.r);
  float stripeG = fract(direction);
  float g = getColorChanges(color1.g, color2.g, stripeG, w, blur + fwidth(stripeG) + gExtraBlur, bump, u_colorTint.g);
  float stripeB = fract(direction - dispersionBlue);
  float b = getColorChanges(color1.b, color2.b, stripeB, w, blur + fwidth(stripeB), bump, u_colorTint.b);

  vec3 sheen = mix(vec3(1.0), u_colorTint.rgb, 0.45 * u_colorTint.a);
  r *= sheen.r;
  g *= sheen.g;
  b *= sheen.b;

  float rim = smoothstep(0.78, 1.0, depth) * u_light;
  r *= 1.0 - rim * 0.62;
  g *= 1.0 - rim * 0.62;
  b *= 1.0 - rim * 0.58;

  float pour = u_reveal * 1.25 - 0.1;
  opacity *= smoothstep(1.0 - pour, 1.15 - pour, depth) * smoothstep(0.0, 0.25, u_reveal);

  vec3 color = vec3(r, g, b) * opacity;
  vec3 back = u_colorBack.rgb * u_colorBack.a;
  color += back * (1.0 - opacity);
  opacity += u_colorBack.a * (1.0 - opacity);
  color += 1.0 / 256.0 * (fract(sin(dot(0.014 * gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453123) - 0.5);
  fragColor = vec4(color, opacity);
}`;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const parseColor = (() => {
  let context = null;
  return (value, fallback) => {
    if (typeof document === 'undefined') return fallback;
    context ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    if (!context) return fallback;
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = 'rgba(0, 0, 0, 0)';
    context.fillStyle = String(value);
    context.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
    return [r / 255, g / 255, b / 255, a / 255];
  };
})();

const loadImage = src =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('MetallicPaint: failed to load the image'));
    image.src = src;
  });

const isVector = async src => {
  if (/\.svg($|[?#])/i.test(src) || src.startsWith('data:image/svg+xml')) return true;
  if (!src.startsWith('blob:')) return false;
  try {
    const blob = await (await fetch(src)).blob();
    return blob.type === 'image/svg+xml';
  } catch {
    return false;
  }
};

const drawImageSource = async src => {
  const [image, vector] = await Promise.all([loadImage(src), isVector(src)]);
  let width = image.naturalWidth || image.width || MAX_SIDE;
  let height = image.naturalHeight || image.height || MAX_SIDE;
  const longest = Math.max(width, height);
  const fit = vector ? MAX_SIDE / longest : clamp(1024 / longest, 1, MAX_SIDE / longest);
  width = Math.max(1, Math.round(width * fit));
  height = Math.max(1, Math.round(height * fit));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, width, height);
  const data = ctx.getImageData(0, 0, width, height);
  let opaque = true;
  for (let i = 3; i < data.data.length; i += 4) {
    if (data.data[i] < 250) {
      opaque = false;
      break;
    }
  }
  if (opaque) {
    for (let i = 0; i < data.data.length; i += 4) {
      const light = Math.min(data.data[i], data.data[i + 1], data.data[i + 2]);
      data.data[i + 3] = Math.round(clamp((250 - light) / 30, 0, 1) * 255);
    }
    ctx.putImageData(data, 0, 0);
  }
  return canvas;
};

const drawTextSource = async (text, fontFamily, fontWeight) => {
  const size = 320;
  const font = `${fontWeight} ${size}px ${fontFamily}`;
  try {
    await document.fonts?.load(font, text);
  } catch {
    return null;
  }
  const probe = document.createElement('canvas').getContext('2d');
  probe.font = font;
  const metrics = probe.measureText(text);
  const ascent = metrics.actualBoundingBoxAscent || size * 0.8;
  const descent = metrics.actualBoundingBoxDescent || size * 0.2;
  const left = metrics.actualBoundingBoxLeft || 0;
  const right = metrics.actualBoundingBoxRight || metrics.width;
  const pad = size * 0.12;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(left + right + pad * 2);
  canvas.height = Math.ceil(ascent + descent + pad * 2);
  const ctx = canvas.getContext('2d');
  ctx.font = font;
  ctx.fillStyle = '#000';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, pad + left, pad + ascent);
  return canvas;
};

const nextTask = () =>
  new Promise(resolve => {
    const channel = new MessageChannel();
    channel.port1.onmessage = () => {
      channel.port1.close();
      resolve();
    };
    channel.port2.postMessage(0);
  });

const preparePoisson = (mask, width, height) => {
  const interior = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      if (!mask[i]) continue;
      const boundary =
        x === 0 ||
        y === 0 ||
        x === width - 1 ||
        y === height - 1 ||
        !mask[i - 1] ||
        !mask[i + 1] ||
        !mask[i - width] ||
        !mask[i + width] ||
        !mask[i - width - 1] ||
        !mask[i - width + 1] ||
        !mask[i + width - 1] ||
        !mask[i + width + 1];
      if (!boundary) interior.push(i);
    }
  }
  const field = new Float32Array(width * height);
  const red = [];
  const black = [];
  interior.forEach(i => (((i % width) + Math.floor(i / width)) % 2 === 0 ? red.push(i) : black.push(i)));
  const relax = list => {
    for (let k = 0; k < list.length; k++) {
      const i = list[k];
      const sum = field[i + 1] + field[i - 1] + field[i - width] + field[i + width];
      field[i] = 1.9 * ((0.01 + sum) / 4) - 0.9 * field[i];
    }
  };
  const peak = () => {
    let top = 0;
    interior.forEach(i => {
      if (field[i] > top) top = field[i];
    });
    return top || 1;
  };
  return { field, red, black, relax, peak };
};

const solvePoisson = async (mask, width, height, live) => {
  const { field, red, black, relax, peak } = preparePoisson(mask, width, height);
  await nextTask();
  if (!live()) return null;
  const batch = clamp(Math.floor(RELAX_BUDGET / Math.max(1, red.length + black.length)), 1, 8);
  for (let iteration = 0; iteration < 40; iteration++) {
    relax(red);
    relax(black);
    if (iteration % batch === batch - 1 && iteration < 39) {
      await nextTask();
      if (!live()) return null;
    }
  }
  return { field, peak: peak() };
};

const readMask = (source, workW, workH) => {
  const small = document.createElement('canvas');
  small.width = workW;
  small.height = workH;
  const smallCtx = small.getContext('2d', { willReadFrequently: true });
  smallCtx.drawImage(source, 0, 0, workW, workH);
  const smallData = smallCtx.getImageData(0, 0, workW, workH).data;
  const mask = new Uint8Array(workW * workH);
  for (let i = 0; i < mask.length; i++) mask[i] = smallData[i * 4 + 3] > 0 ? 1 : 0;
  return { small, smallCtx, mask };
};

const drawDepth = async ({ small, smallCtx, mask }, { field, peak }, workW, workH, width, height, live) => {
  const gradient = smallCtx.createImageData(workW, workH);
  for (let i = 0; i < mask.length; i++) {
    const p = i * 4;
    const value = mask[i] ? 255 * (1 - field[i] / peak) : 255;
    gradient.data[p] = value;
    gradient.data[p + 1] = value;
    gradient.data[p + 2] = value;
    gradient.data[p + 3] = mask[i] ? 255 : 0;
  }
  smallCtx.putImageData(gradient, 0, 0);

  const out = document.createElement('canvas');
  out.width = width;
  out.height = height;
  const outCtx = out.getContext('2d', { willReadFrequently: true });
  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = 'high';
  if (width <= workW || height <= workH) {
    outCtx.drawImage(small, 0, 0, workW, workH, 0, 0, width, height);
    return outCtx.getImageData(0, 0, width, height);
  }
  const image = outCtx.createImageData(width, height);
  const rows = Math.max(1, Math.floor(STRIP_PIXELS / width));
  for (let y = 0; y < height; y += rows) {
    const strip = Math.min(rows, height - y);
    outCtx.save();
    outCtx.beginPath();
    outCtx.rect(0, y, width, strip);
    outCtx.clip();
    outCtx.drawImage(small, 0, 0, workW, workH, 0, 0, width, height);
    outCtx.restore();
    image.data.set(outCtx.getImageData(0, y, width, strip).data, y * width * 4);
    if (y + strip < height) {
      await nextTask();
      if (!live()) return null;
    }
  }
  return image;
};

const packChannels = async (result, source, width, height, live) => {
  const original = source.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, width, height).data;
  const bounds = [width, height, -1, -1];
  const rows = Math.max(1, Math.floor(STRIP_PIXELS / width));
  for (let y = 0, i = 0; y < height; y++) {
    if (y && y % rows === 0) {
      await nextTask();
      if (!live()) return null;
    }
    for (let x = 0; x < width; x++, i += 4) {
      const alpha = original[i + 3];
      if (alpha === 0) {
        result.data[i] = 255;
        result.data[i + 1] = 0;
      } else {
        result.data[i] = result.data[i + 3] === 0 ? 0 : result.data[i];
        result.data[i + 1] = alpha;
        if (x < bounds[0]) bounds[0] = x;
        if (x > bounds[2]) bounds[2] = x;
        if (y < bounds[1]) bounds[1] = y;
        bounds[3] = y;
      }
      result.data[i + 2] = 255;
      result.data[i + 3] = 255;
    }
  }
  return bounds;
};

const processShape = async (source, live) => {
  await nextTask();
  if (!live()) return null;
  const width = source.width;
  const height = source.height;
  const fit = WORKING_SIZE / Math.min(width, height);
  const workW = Math.max(2, Math.round(width * fit));
  const workH = Math.max(2, Math.round(height * fit));
  const work = readMask(source, workW, workH);
  await nextTask();
  if (!live()) return null;
  const solved = await solvePoisson(work.mask, workW, workH, live);
  if (!solved) return null;
  await nextTask();
  if (!live()) return null;
  const image = await drawDepth(work, solved, workW, workH, width, height, live);
  if (!image) return null;
  await nextTask();
  if (!live()) return null;
  const bounds = await packChannels(image, source, width, height, live);
  if (!bounds) return null;
  return { image, bounds };
};

const compile = (gl, type, source) => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
};

export default function MetallicPaint({
  imageSrc,
  text,
  fontFamily = 'system-ui, sans-serif',
  fontWeight = 800,
  color = '#ffffff',
  backgroundColor = 'transparent',
  density = 2,
  softness = 0.1,
  dispersion = 0.3,
  distortion = 0.07,
  edgeBend = 0.6,
  angle = 70,
  speed = 1,
  scale = 0.6,
  rotation = 0,
  mouseTilt = 0.5,
  lightMode = false,
  intro = true,
  paused = false,
  dpr,
  className = '',
  style
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const settingsRef = useRef(null);

  settingsRef.current = {
    tint: parseColor(color, [1, 1, 1, 1]),
    back: parseColor(backgroundColor, [0, 0, 0, 0]),
    density: clamp(density, 0.5, 12),
    softness: clamp(softness, 0, 1),
    dispersion: clamp(dispersion, -1, 1),
    distortion: clamp(distortion, 0, 1),
    edgeBend: clamp(edgeBend, 0, 1),
    angle,
    speed,
    scale: Math.max(0.05, scale),
    rotation,
    mouseTilt: clamp(mouseTilt, 0, 1.5),
    lightMode,
    intro,
    paused,
    dpr
  };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return undefined;
    const parallel = gl.getExtension('KHR_parallel_shader_compile');
    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) {
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      gl.deleteProgram(program);
      return undefined;
    }
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);

    const uniforms = {};
    const link = () => {
      const linked = gl.getProgramParameter(program, gl.LINK_STATUS);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      if (!linked) return false;
      gl.useProgram(program);
      const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < count; i++) {
        const info = gl.getActiveUniform(program, i);
        if (info) uniforms[info.name] = gl.getUniformLocation(program, info.name);
      }
      gl.uniform1i(uniforms.u_image, 0);
      return true;
    };
    if (!parallel && !link()) {
      gl.deleteProgram(program);
      return undefined;
    }

    const vao = gl.createVertexArray();
    const buffer = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 0, 255, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const state = {
      raf: 0,
      last: 0,
      time: 0,
      visible: true,
      ready: !parallel,
      queued: undefined,
      pending: false,
      hasImage: false,
      imageAspect: 1,
      imageWidth: 1,
      imageHeight: 1,
      bounds: null,
      width: 0,
      height: 0,
      revealStart: -1,
      reveal: settingsRef.current.intro && !reduce ? 0 : 1,
      tiltX: 0,
      tiltY: 0,
      velocityX: 0,
      velocityY: 0,
      targetX: 0,
      targetY: 0,
      alive: true
    };

    const resize = () => {
      const s = settingsRef.current;
      const rect = container.getBoundingClientRect();
      const base = s.dpr ?? Math.min(window.devicePixelRatio || 1, 2);
      let ratio = Math.max(base, 2);
      const pixels = rect.width * rect.height * ratio * ratio;
      if (pixels > MAX_PIXELS) ratio *= Math.sqrt(MAX_PIXELS / pixels);
      const width = Math.max(1, Math.round(rect.width * ratio));
      const height = Math.max(1, Math.round(rect.height * ratio));
      if (width === state.width && height === state.height) return;
      state.width = width;
      state.height = height;
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    };

    const markBox = s => {
      const bounds = state.bounds;
      if (!bounds || bounds[2] < bounds[0]) return null;
      const aspect = state.imageAspect;
      const boxHeight = Math.min(state.width / aspect, state.height) * s.scale;
      const turn = (s.rotation * Math.PI) / 180;
      const cos = Math.cos(turn);
      const sin = Math.sin(turn);
      let left = Infinity;
      let right = -Infinity;
      let bottom = Infinity;
      let top = -Infinity;
      for (let corner = 0; corner < 4; corner++) {
        const u = (corner & 1 ? bounds[2] + 1 : bounds[0]) / state.imageWidth;
        const v = (corner & 2 ? bounds[3] + 1 : bounds[1]) / state.imageHeight;
        const x = (u - 0.5) * aspect;
        const y = 0.5 - v;
        const px = (cos * x + sin * y) * boxHeight + state.width / 2;
        const py = (cos * y - sin * x) * boxHeight + state.height / 2;
        left = Math.min(left, px);
        right = Math.max(right, px);
        bottom = Math.min(bottom, py);
        top = Math.max(top, py);
      }
      const margin = 8 + (2 * boxHeight) / state.imageHeight;
      const x0 = Math.max(0, Math.floor((left - margin) / 2) * 2);
      const y0 = Math.max(0, Math.floor((bottom - margin) / 2) * 2);
      const x1 = Math.min(state.width, Math.ceil((right + margin) / 2) * 2);
      const y1 = Math.min(state.height, Math.ceil((top + margin) / 2) * 2);
      return [x0, y0, Math.max(0, x1 - x0), Math.max(0, y1 - y0)];
    };

    const draw = () => {
      const s = settingsRef.current;
      if (!state.ready || state.pending || !state.hasImage) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        return;
      }
      gl.useProgram(program);
      gl.uniform2f(uniforms.u_resolution, state.width, state.height);
      gl.uniform1f(uniforms.u_time, state.time);
      gl.uniform1f(uniforms.u_imageAspect, state.imageAspect);
      gl.uniform1f(uniforms.u_scale, s.scale);
      gl.uniform1f(uniforms.u_rotation, s.rotation);
      gl.uniform4f(uniforms.u_colorBack, s.back[0], s.back[1], s.back[2], s.back[3]);
      gl.uniform4f(uniforms.u_colorTint, s.tint[0], s.tint[1], s.tint[2], s.tint[3]);
      gl.uniform1f(uniforms.u_softness, s.softness);
      gl.uniform1f(uniforms.u_repetition, s.density);
      gl.uniform1f(uniforms.u_shiftRed, s.dispersion);
      gl.uniform1f(uniforms.u_shiftBlue, s.dispersion);
      gl.uniform1f(uniforms.u_distortion, s.distortion);
      gl.uniform1f(uniforms.u_contour, s.edgeBend);
      gl.uniform1f(uniforms.u_angle, s.angle);
      gl.uniform2f(uniforms.u_tilt, state.tiltX, state.tiltY);
      gl.uniform1f(uniforms.u_reveal, state.reveal);
      gl.uniform1f(uniforms.u_light, s.lightMode ? 1 : 0);
      const solid = s.back[3] === 1;
      const box = solid || s.back[3] === 0 ? markBox(s) : null;
      if (box && solid) gl.clearColor(s.back[0], s.back[1], s.back[2], 1);
      else gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (box && (box[2] === 0 || box[3] === 0)) return;
      gl.bindVertexArray(vao);
      if (box) {
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(box[0], box[1], box[2], box[3]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.disable(gl.SCISSOR_TEST);
      } else {
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    };

    const frame = now => {
      state.raf = 0;
      if (!state.alive) return;
      const s = settingsRef.current;
      const dt = state.last ? Math.min(0.05, (now - state.last) / 1000) : 1 / 60;
      state.last = now;
      const moving = !s.paused && !reduce && s.speed !== 0;
      if (moving) state.time += dt * s.speed;

      let busy = moving;
      if (state.reveal < 1 && !state.pending) {
        if (state.revealStart < 0) state.revealStart = now;
        const progress = clamp((now - state.revealStart) / 1600, 0, 1);
        state.reveal = 1 - (1 - progress) ** 3;
        if (moving) state.time += dt * 2.4 * (1 - progress) ** 2;
        busy = true;
      }

      const stiffness = 60;
      const damping = 14;
      const steps = Math.max(1, Math.ceil(dt / (1 / 240)));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        state.velocityX += (stiffness * (state.targetX * s.mouseTilt - state.tiltX) - damping * state.velocityX) * h;
        state.velocityY += (stiffness * (state.targetY * s.mouseTilt - state.tiltY) - damping * state.velocityY) * h;
        state.tiltX += state.velocityX * h;
        state.tiltY += state.velocityY * h;
      }
      if (
        Math.abs(state.targetX * s.mouseTilt - state.tiltX) > 0.0005 ||
        Math.abs(state.targetY * s.mouseTilt - state.tiltY) > 0.0005 ||
        Math.abs(state.velocityX) + Math.abs(state.velocityY) > 0.0005
      ) {
        busy = true;
      }

      draw();
      if (busy && state.visible) state.raf = requestAnimationFrame(frame);
      else state.last = 0;
    };

    const wake = () => {
      if (!state.raf && state.alive && state.visible) state.raf = requestAnimationFrame(frame);
    };

    const dispose = () => {
      state.alive = false;
      cancelAnimationFrame(state.raf);
      resizeObserver.disconnect();
      visibility.disconnect();
      canvas.removeEventListener('webglcontextlost', onLost);
      container.removeEventListener('pointermove', onMove);
      container.removeEventListener('pointerleave', onLeave);
      if (engineRef.current === engine) engineRef.current = null;
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    };

    const poll = now => {
      state.raf = 0;
      if (!state.alive) return;
      if (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
        state.raf = requestAnimationFrame(poll);
        return;
      }
      if (!link()) {
        dispose();
        return;
      }
      state.ready = true;
      if (state.queued !== undefined) {
        upload(state.queued);
        state.queued = undefined;
      }
      frame(now);
    };

    const onMove = event => {
      const rect = container.getBoundingClientRect();
      state.targetX = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1.2, 1.2);
      state.targetY = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1.2, 1.2);
      wake();
    };

    const onLeave = () => {
      state.targetX = 0;
      state.targetY = 0;
      wake();
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      draw();
    });
    resizeObserver.observe(container);

    const visibility = new IntersectionObserver(entries => {
      state.visible = entries.some(entry => entry.isIntersecting);
      if (state.visible) wake();
    });
    visibility.observe(container);

    const onLost = event => {
      event.preventDefault();
      state.alive = false;
      cancelAnimationFrame(state.raf);
    };

    canvas.addEventListener('webglcontextlost', onLost);
    container.addEventListener('pointermove', onMove);
    container.addEventListener('pointerleave', onLeave);

    const upload = shape => {
      state.pending = false;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      if (shape) {
        const data = shape.image;
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, data);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        state.imageAspect = data.width / data.height;
        state.imageWidth = data.width;
        state.imageHeight = data.height;
        state.bounds = shape.bounds;
        state.hasImage = true;
      } else {
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          1,
          1,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          new Uint8Array([255, 0, 255, 255])
        );
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        state.imageAspect = 1;
        state.bounds = null;
        state.hasImage = false;
      }
    };

    const engine = {
      setPending: value => {
        state.pending = value;
        if (value) state.queued = undefined;
        draw();
      },
      setImage: shape => {
        if (!state.ready) {
          state.queued = shape;
          return;
        }
        upload(shape);
        draw();
        wake();
      },
      wake,
      redraw: () => {
        resize();
        draw();
        wake();
      }
    };
    engineRef.current = engine;

    resize();
    draw();
    if (state.ready) wake();
    else state.raf = requestAnimationFrame(poll);

    return dispose;
  }, []);

  useEffect(() => {
    let active = true;
    const source = text ? drawTextSource(text, fontFamily, fontWeight) : imageSrc ? drawImageSource(imageSrc) : null;
    if (!source) {
      engineRef.current?.setImage(null);
      return undefined;
    }
    engineRef.current?.setPending(true);
    source
      .then(canvas => (active && canvas ? processShape(canvas, () => active) : null))
      .then(shape => {
        if (active && shape) engineRef.current?.setImage(shape);
      })
      .catch(() => {
        if (active) engineRef.current?.setImage(null);
      });
    return () => {
      active = false;
    };
  }, [imageSrc, text, fontFamily, fontWeight]);

  useEffect(() => {
    engineRef.current?.redraw();
  });

  return (
    <div ref={containerRef} className={`metallic-paint ${className}`.trim()} style={style}>
      <canvas ref={canvasRef} className="metallic-paint-canvas" />
    </div>
  );
}

```

### Component CSS
```css
.metallic-paint {
  position: relative;
  width: 100%;
  height: 100%;
}

.metallic-paint-canvas {
  display: block;
  width: 100%;
  height: 100%;
}

```

### Integration Instructions
1. Install any listed dependencies.
2. Copy the component source into the appropriate directory in the project.
3. Import the CSS file alongside the component.
4. Import and render the component using the usage example above as a starting point.
5. Adjust props as needed for the specific use case — refer to the props table for all available options.

### More from React Bits
The full library index, including everything reactbits.dev offers, is at https://reactbits.dev/llms.txt — fetch it if this component is not the right fit or the project needs more pieces.
