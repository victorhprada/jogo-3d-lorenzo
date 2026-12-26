"""Reduz o modelo inteiro do gerador 3D (centenas de milhares de triângulos) a um low-poly, mantendo as texturas dele.

    python blender/reduzir.py ~/Downloads/vespeira.glb blender/fontes/vespeira-meshy.glb --triangulos 10000

Serve quando o low-poly baixado do Meshy vem sem a textura de cor, ou com menos triângulos do que o limite permite.
O resultado é o que blender/gerado.py corta. Deixe folga no número: o corte acrescenta as tampas das juntas.
"""
import argparse
import sys

import bpy

p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument("entrada")
p.add_argument("saida")
p.add_argument("--triangulos", type=int, default=10_000)
opcoes = p.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else None)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=opcoes.entrada)
malhas = [o for o in bpy.context.scene.objects if o.type == "MESH"]
total = 0
for o in malhas:
    o.data.calc_loop_triangles()
    total += len(o.data.loop_triangles)
for o in malhas:
    bpy.context.view_layer.objects.active = o
    reduz = o.modifiers.new("reduz", "DECIMATE")
    reduz.ratio = min(1, opcoes.triangulos / total)
    bpy.ops.object.modifier_apply(modifier=reduz.name)
    o.data.calc_loop_triangles()
    print("TRIÂNGULOS", o.name, len(o.data.loop_triangles), "de", total)
bpy.ops.export_scene.gltf(filepath=opcoes.saida, export_format="GLB", export_yup=True, export_tangents=False)
