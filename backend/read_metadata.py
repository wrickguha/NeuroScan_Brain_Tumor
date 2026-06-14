import zipfile
import json

keras_file = "model/model.keras"

with zipfile.ZipFile(keras_file, "r") as z:
    metadata_bytes = z.read("metadata.json")
    metadata = json.loads(metadata_bytes.decode("utf-8"))
    
print("metadata.json content:")
print(json.dumps(metadata, indent=2))
