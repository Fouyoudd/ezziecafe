import sys,glob,os;sys.path.insert(0,'.')
from common import *;import dr_render
for f in sorted(glob.glob('/home/claude/ez/glb/*.glb')):
    id=os.path.basename(f)[:-4]
    if len(sys.argv)>1 and id not in sys.argv[1].split(','):continue
    reset();MATS.clear();s=dr_render.setup(624,528,64);s.view_settings.look='AgX - High Contrast'
    bpy.ops.import_scene.gltf(filepath=f);S=2.6
    e=bpy.data.objects.new('r',None);s.collection.objects.link(e)
    for o in list(s.objects):
        if o.type=='MESH' and o.name!='floor' and not o.parent:o.parent=e
    for o in list(s.objects):
        if o.parent is None and o.type=='EMPTY' and o is not e:o.parent=e
    e.scale=(S,)*3;e.rotation_euler=(0,0,.25);e.location=(0,0,-.5);seen=set()
    for o in s.objects:
        if o.type!='MESH' or o.name=='floor':continue
        for sl in o.material_slots:
            m=sl.material
            if m.name in seen:continue
            seen.add(m.name);N=m.node_tree.nodes;L=m.node_tree.links;b=N.get('Principled BSDF');
            if not b:continue
            rg=b.inputs['Roughness'].default_value;c=b.inputs['Base Color'].default_value[:]
            tc=N.new('ShaderNodeTexCoord');n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=7;n.inputs['Detail'].default_value=7;n.inputs['Roughness'].default_value=.62;L.new(tc.outputs['Object'],n.inputs['Vector'])
            plate=rg<.36 and rg>.29 and max(c[:3])-min(c[:3])<.28 and min(c[:3])>.22
            bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=0 if plate else .55 if rg>.45 else .22;bp.inputs['Distance'].default_value=.12;L.new(n.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal'])
            if not plate:
                h=N.new('ShaderNodeMix');h.data_type='RGBA';h.blend_type='MULTIPLY';h.inputs[0].default_value=.75;h.inputs[6].default_value=c;r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.3;r.color_ramp.elements[0].color=(.52,.42,.34,1);r.color_ramp.elements[1].position=.62;r.color_ramp.elements[1].color=(1,1,1,1);L.new(n.outputs[0],r.inputs[0]);L.new(r.outputs[0],h.inputs[7]);L.new(h.outputs[2],b.inputs['Base Color'])
                b.inputs['Subsurface Weight'].default_value=.18;b.inputs['Subsurface Radius'].default_value=(1,.5,.3);b.inputs['Subsurface Scale'].default_value=.25
            if not plate:b.inputs['Roughness'].default_value=max(.42,rg);b.inputs['Specular IOR Level'].default_value=.32
    cam=camera((0,-30,22),(0,0,1.4),78);aim(cam,(0,-27*1.18,20*1.18),(0,0,1.0));shot(f'/home/claude/bl/out/thumb_{id}.png')
