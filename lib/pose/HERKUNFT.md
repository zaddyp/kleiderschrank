# Pose-Modell

`pose.onnx` ist das Netz `pose_landmarks_detector` aus MediaPipe Pose Landmarker (Full) von Google, Apache-2.0 (`LICENSE`). Quelle: https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/latest/pose_landmarker_full.task (SHA-256 `4eaa5eb7a98365221087693fcc286334cf0858e2eb6e15b506aa4a7ecdcec4ad`).

Geändert: mit `tools/pose-umwandeln.py` nach ONNX umgewandelt, Gewichte in halber Genauigkeit. Es läuft mit der ONNX Runtime der App. Die JavaScript-Bibliothek `@mediapipe/tasks-vision` ist bewusst nicht enthalten, weil sie Nutzungsdaten an Google meldet.
