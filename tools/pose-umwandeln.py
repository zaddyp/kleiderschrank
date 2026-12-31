"""Wandelt MediaPipe Pose Landmarker (Full, Apache-2.0) nach ONNX um, Gewichte in halber Genauigkeit.

Braucht: Python 3.11, tensorflow-cpu 2.15, tf2onnx, onnx 1.16
Aufruf: python tools/pose-umwandeln.py pose_landmarks_detector.tflite lib/pose/pose.onnx
"""
import subprocess, sys, tempfile, os
import numpy as np, onnx
from onnx import helper, numpy_helper, TensorProto

ein, aus = sys.argv[1:3]
with tempfile.TemporaryDirectory() as d:
    p = os.path.join(d, 'a.onnx')
    subprocess.run([sys.executable, '-m', 'tf2onnx.convert', '--tflite', ein, '--output', p, '--opset', '13'], check=True)
    m = onnx.load(p)
g = m.graph
for i, t in enumerate(list(g.initializer)):
    a = numpy_helper.to_array(t)
    if a.dtype == np.float32 and a.size > 64:
        g.initializer.remove(t)
        g.initializer.append(numpy_helper.from_array(a.astype(np.float16), t.name + '_h'))
        g.node.insert(0, helper.make_node('Cast', [t.name + '_h'], [t.name], to=TensorProto.FLOAT))
onnx.checker.check_model(m)
onnx.save(m, aus)
