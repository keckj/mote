/** WHY: the water routes need heights from the same stored field a visitor
 * walks on. Sweep the globe from above, keeping the most nearly overhead
 * reading. Run from the project root. */
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs'
import { openPage, ready } from './chrome.ts'
import { serve } from './serve.ts'

async function survey(source) {
    const { camera, renderer, gpu: { device } } = mote
    mote.wind(0)
    camera.walking = false
    const code = source + `
    @group(0) @binding(3) var<storage, read_write> terrain: array<vec4f>;
    const TALLEST = 0.0;
    const PATIENCE = 800u;
    fn exact(leaf: Leaf, p: vec3f) -> vec4f { return coarse(leaf, p); }

    @compute @workgroup_size(8,8)
    fn survey(@builtin(global_invocation_id) id: vec3u) {
        let a = (vec2f(id.xy) + 0.5 - vec2f(512,256)) * (3.14159265/512.0);
        let up = vec3f(cos(a.y)*cos(a.x),sin(a.y),cos(a.y)*sin(a.x));
        let score = dot(up,normalize(-F.middle));
        let i = id.x + id.y*1024u;
        if (score < 0.88 || score <= terrain[i].y) { return; }
        let h = 40000.0;
        let hit = march(F.middle+up*(F.body_radius+h),-up,0.,h*3.,1.);
        if (hit.t > 0.) { terrain[i] = vec4f(h-hit.t,score,region_at(4u,up).basin,region_at(4u,up).frost); }
    }`
    const module = device.createShaderModule({code})
    const pipeline = await device.createComputePipelineAsync({layout:'auto',compute:{module}})
    const size = 1024*512*16
    const points = device.createBuffer({size,usage: GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC})
    const back = device.createBuffer({size,usage: GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ})
    const ground = renderer.scene.ground
    const group = device.createBindGroup({layout:pipeline.getBindGroupLayout(0),
        entries:[renderer.uniform,ground.nodes,ground.field,points].map((buffer,binding)=>({binding,resource:{buffer}}))})
    window.measure = async (direction) => {
        camera.look(direction.map(x => x*renderer.bodyRadius*1.72),[0,0,0])
        for (let frame=0; frame<52; frame++) await new Promise(requestAnimationFrame)
        const encoder = device.createCommandEncoder()
        const pass = encoder.beginComputePass()
        pass.setPipeline(pipeline)
        pass.setBindGroup(0,group)
        pass.dispatchWorkgroups(128,64)
        pass.end()
        device.queue.submit([encoder.finish()])
    }
    window.heights = async () => {
        const encoder = device.createCommandEncoder()
        encoder.copyBufferToBuffer(points,0,back,0,size)
        device.queue.submit([encoder.finish()])
        await back.mapAsync(GPUMapMode.READ)
        const bytes = new Uint8Array(back.getMappedRange())
        let data = ''
        for (let i=0; i<size; i+=16000) data += String.fromCharCode(...bytes.slice(i,i+16000))
        return btoa(data)
    }
    return {world:mote.world(),sun:mote.sun()}
}

const server = await serve()
let page
try {
    page = await openPage(server.url+'?mars',{width:1152,height:1152})
    await ready(page,120)
    const source = ['common','field','forest','regions','stones','march'].map(name=>readFileSync('src/shaders/'+name+'.wgsl','utf8')).join('\n')
    console.log(await page.evaluate('('+survey+')('+JSON.stringify(source)+')'))
    for(let i=0; i<48; i++) {
        const y = 1-(2*i+1)/48, r = Math.sqrt(1-y*y), a = i*2.39996323
        const n = [r*Math.cos(a),y,r*Math.sin(a)]
        await page.evaluate('measure('+JSON.stringify(n)+')')
    }
    const raw = await page.evaluate('heights()',60000)
    if(page.trouble.length) throw Error(page.trouble.join('\n'))
    mkdirSync('scratch/terra',{recursive:true})
    writeFileSync('scratch/terra/survey.raw',Buffer.from(raw,'base64'))
} finally {
    await page?.close()
    await server.close()
}
