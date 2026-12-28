import bpy, math, os
from mathutils import Matrix, Vector
b=bpy
b.ops.wm.read_factory_settings(use_empty=True)
joints={'corpo':(0,0,1.0),'peito':(0,0,1.12),'cabeca':(0,0,1.57),'ombro':(.29,0,1.48),'cotovelo':(.29,0,1.18),'coxa':(.13,0,.96),'joelho':(.13,0,.56),'tornozelo':(.13,0,.14)}
A=Matrix.Rotation(-math.radians(14),4,'Y'); mirror=Matrix.Scale(-1,4,(1,0,0))
for path,offset in [(os.environ['ORIGINAL'],.79),(os.environ['NOVO'],-.79)]:
    existing=set(b.data.objects)
    b.ops.import_scene.gltf(filepath=path)
    obs=[o for o in b.data.objects if o not in existing and o.type=='MESH']
    group=[]
    for o in obs:
        part=o.name.split('.')[0].removeprefix('estrondo_')
        part=part.removesuffix('_luz').removesuffix('_visor')
        left=part.endswith('_esq'); part=part.removesuffix('_esq')
        if part not in joints: b.data.objects.remove(o,do_unlink=True);continue
        M=Matrix.Translation(joints[part])
        if part=='ombro': M=M@A
        if part=='cotovelo': M=Matrix.Translation(joints['ombro'])@A@Matrix.Translation((0,0,-.30))
        side=Matrix.Translation((offset,0,0))
        if part in ['cotovelo','coxa','joelho','tornozelo']:
            d=o.copy();b.context.collection.objects.link(d);d.matrix_world=side@mirror@M;group.append(d)
        o.matrix_world=side@(mirror@M if left else M);group.append(o)
    b.context.view_layer.update()
    zmin=min((o.matrix_world@Vector(v)).z for o in group for v in o.bound_box)
    for o in group:o.location.z-=zmin
s=b.context.scene;s.render.engine='CYCLES';s.cycles.samples=64;s.cycles.use_denoising=False;s.cycles.max_bounces=4
s.render.resolution_x=1300;s.render.resolution_y=1024;s.render.resolution_percentage=100
s.world=b.data.worlds.new('Estudio');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.23,.25,.29,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.45
def point(o,target=(0,0,.94)):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
for loc,power,size,color in [((-3,3,4),280,4,(1,.94,.89)),((2,4,2),190,3,(.82,.9,1)),((1,-2,3.2),260,3,(.8,.89,1)),((-2,-2,1.5),130,2,(1,.91,.85))]:
    b.ops.object.light_add(type='AREA',location=loc);o=b.context.object;point(o);o.data.energy=power;o.data.size=size;o.data.color=color
b.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.002));floor=b.context.object
m=b.data.materials.new('Studio');m.diffuse_color=(.16,.17,.185,1);m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.16,.17,.185,1);m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.87;floor.data.materials.append(m)
b.ops.object.camera_add(location=(0,6,1.20));cam=b.context.object;s.camera=cam;point(cam);cam.data.type='ORTHO';cam.data.ortho_scale=3.12
s.view_settings.look='AgX - Medium High Contrast';s.render.image_settings.file_format='PNG';s.render.filepath=os.environ['OUTPUT']
b.ops.render.render(write_still=True)
