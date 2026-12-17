import { T, PI, clamp, group, mesh, plane, box, mat, ball, flat, v } from './kit.js'
import { trayY, frontZ } from './tray.js'
export function view(canvas) {
  const renderer = new T.WebGLRenderer({
    antialias: true,
    canvas,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene()
  scene.background = new T.Color(0xe8e0d0)
  scene.fog = new T.FogExp2(0xe7d8c2, 0.052)
  const camera = new T.PerspectiveCamera(42, 1, 0.035, 42)
  camera.position.set(0, 1.44, 1.16)
  camera.rotation.x = -0.048
  const hemi = new T.HemisphereLight(0xfff4e8, 0xdcb9a2, 1.36)
  scene.add(hemi)
  const key = new T.DirectionalLight(0xfff0dd, 2.35)
  key.position.set(-2.45, 4.28, 1.32)
  key.target.position.set(0.05, 1.22, 0)
  scene.add(key, key.target)
  key.castShadow = true
  key.shadow.mapSize.set(1536, 1536)
  Object.assign(key.shadow.camera, { left: -1.23, right: 1.23, top: 1.23, bottom: -1.23, near: 0.3, far: 7 })
  key.shadow.bias = -0.00025
  key.shadow.normalBias = 0.0023
  key.shadow.radius = 3
  const rim = new T.DirectionalLight(0xd8e8ff, 1.94)
  rim.position.set(0.65, 1, -2.5)
  scene.add(rim)
  const soft = new T.PointLight(0xffdfbe, 1.6, 3)
  soft.position.set(-0.72, 2.17, 0.45)
  scene.add(soft)
  const trayCam = new T.PerspectiveCamera(40, 1.45, 0.01, 4)
  const sensor = document.querySelector('#sensor')
  const target = new T.WebGLRenderTarget(1, 1, { depthTexture: new T.DepthTexture(1, 1), samples: 2 })
  const post = new T.Scene(),
    lens = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const grade = new T.ShaderMaterial({
    uniforms: {
      colorTex: { value: target.texture },
      depthTex: { value: target.depthTexture },
      ratio: { value: 1 },
      amount: { value: 1 },
    },
    vertexShader: 'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 uv0;
  uniform sampler2D colorTex;
  uniform sampler2D depthTex;
  uniform float amount;
  uniform float ratio;
  float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
  void main(){
    float d=texture2D(depthTex,uv0).x;
    float z=.035*42./(42.-d*(42.-.035));
    vec3 c=texture2D(colorTex,uv0).rgb;
    float r=smoothstep(1.75,5.85,z)*amount;
    if(r>.03){
     vec3 v=c;
     for(int i=0;i<12;i++){
      float a=float(i)*2.4;
      vec2 ofs=vec2(sin(a)/ratio,cos(a))*.0039*sqrt(float(i+1)/12.)*r;
      v+=texture2D(colorTex,uv0+ofs).rgb;
     }
     c=v/13.;
    }
    vec2 u=uv0-.5;
    c=pow(max(vec3(0.),c),vec3(1.085))*1.085;
    c*=vec3(1.,.987,.977)*(1.06-.57*dot(u,u));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=.016*(noise(gl_FragCoord.xy)-.5);
  }`,
  })
  post.add(new T.Mesh(new T.PlaneGeometry(2, 2), grade))
  let quality = true
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      a = w / h
    renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio || 1,
        quality ? 1.8 : 1.05,
        Math.sqrt((quality ? 3200000 : 1300000) / (w * h)),
      ),
    )
    renderer.setSize(w, h, false)
    target.setSize(canvas.width, canvas.height)
    grade.uniforms.ratio.value = a
    camera.aspect = a
    camera.fov = 42 + clamp((1.42 - a) * 25, 0, 29)
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', resize)
  return {
    scene,
    camera,
    resize,
    quality(on) {
      quality = on
      renderer.shadowMap.enabled = on
      resize()
    },
    draw(tray = null, blur = 1) {
      grade.uniforms.amount.value = blur
      renderer.setRenderTarget(quality ? target : null)
      renderer.render(scene, camera)
      if (quality) {
        renderer.setRenderTarget(null)
        renderer.render(post, lens)
      }
      sensor.hidden = !tray || tray.index < 0
      if (!sensor.hidden) {
        // Use a second live view of the same drawers for the service display.
        const hh = trayY(tray.index),
          z = frontZ(tray.open)
        trayCam.position.set(-0.79, hh + 0.4, z - 0.784)
        trayCam.lookAt(-0.012, hh + 0.048, z - 0.086)
        const r = sensor.getBoundingClientRect(),
          c = canvas.getBoundingClientRect()
        const x = r.x - c.x,
          y = c.height - r.bottom,
          w = r.width,
          h = r.height
        renderer.setScissorTest(true)
        renderer.setScissor(x, y, w, h)
        renderer.setViewport(x, y, w, h)
        renderer.shadowMap.autoUpdate = false
        renderer.render(scene, trayCam)
        renderer.shadowMap.autoUpdate = true
        renderer.setScissorTest(false)
        renderer.setViewport(0, 0, c.width, c.height)
        sensor.firstChild.textContent = 'Tray ' + (tray.index + 1)
      }
    },
  }
}
