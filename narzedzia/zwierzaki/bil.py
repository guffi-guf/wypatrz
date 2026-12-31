"""Zwierzak z obrazka w scenie Blendera: płaska tabliczka ustawiona do kamery, więc ramy, kwiatki i burty zasłaniają ją prawidłowo."""
import bpy,math
from bl import *
G='/home/claude/higgs/z7/gry/'
def bil(png,loc,szer,el=EL,rz=0.,lustro=False,kot=(.5,0.),sila=1.,roz=1.):
    """loc – punkt kotwicy (domyślnie środek dołu obrazka), szer – szerokość tabliczki"""
    im=bpy.data.images.load(G+png,check_existing=True);w,h=im.size;wy=szer*h/w*roz;x0=-szer*kot[0];z0=-wy*kot[1]
    V=[(x0,0,z0),(x0+szer,0,z0),(x0+szer,0,z0+wy),(x0,0,z0+wy)];me=bpy.data.meshes.new('bil');me.from_pydata(V,[],[(0,1,2,3)]);uv=me.uv_layers.new();U=[(0,0),(1,0),(1,1),(0,1)]
    if lustro:U=[(1-a,b) for a,b in U]
    for i,q in enumerate(U):uv.data[i].uv=q
    m=bpy.data.materials.new('bil');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;n.clear();t=n.new('ShaderNodeTexImage');t.image=im;t.interpolation='Cubic'
    ad=n.new('ShaderNodeMixRGB');ad.blend_type='ADD';ad.inputs[0].default_value=1;ad.inputs[2].default_value=(.035,.035,.035,1);l.new(t.outputs[0],ad.inputs[1])
    e=n.new('ShaderNodeEmission');e.inputs[1].default_value=sila;l.new(ad.outputs[0],e.inputs[0]);tr=n.new('ShaderNodeBsdfTransparent');mx=n.new('ShaderNodeMixShader');l.new(t.outputs[1],mx.inputs[0]);l.new(tr.outputs[0],mx.inputs[1]);l.new(e.outputs[0],mx.inputs[2]);o=n.new('ShaderNodeOutputMaterial');l.new(mx.outputs[0],o.inputs[0])
    me.materials.append(m);o=bpy.data.objects.new('bil',me);o.location=loc;o.rotation_euler=(-el,rz,0);link(o);return o
