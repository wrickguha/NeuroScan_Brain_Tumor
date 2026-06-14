import zipfile
import json
import shutil
import os

keras_file = "model/model.keras"
patched_file = "model/model_patched.keras"
backup_file = "model/model.keras.bak"

def patch_config(d):
    """
    Recursively patches the configuration dictionary to fix Keras 3 deserialization bugs.
    """
    if isinstance(d, dict):
        # Remove quantization_config which is unrecognized in some Keras 3 versions
        if "quantization_config" in d:
            print("Removing quantization_config from config:", d.get("name"))
            d.pop("quantization_config", None)

        # Check if this is a Functional model config
        if d.get("class_name") == "Functional" and "config" in d:
            subconfig = d["config"]
            
            # Patch input_layers
            if "input_layers" in subconfig:
                val = subconfig["input_layers"]
                # If it's a list of 3 elements starting with a string, wrap it
                if isinstance(val, list) and len(val) == 3 and isinstance(val[0], str):
                    print("Patching input_layers:", val, "->", [val])
                    subconfig["input_layers"] = [val]
                    
            # Patch output_layers
            if "output_layers" in subconfig:
                val = subconfig["output_layers"]
                # If it's a list of 3 elements starting with a string, wrap it
                if isinstance(val, list) and len(val) == 3 and isinstance(val[0], str):
                    print("Patching output_layers:", val, "->", [val])
                    subconfig["output_layers"] = [val]
        
        # Recurse into all dictionary values
        for k, v in d.items():
            patch_config(v)
            
    elif isinstance(d, list):
        # Recurse into all list items
        for item in d:
            patch_config(item)

# 1. Read original config
print("Reading config from zip...")
with zipfile.ZipFile(keras_file, "r") as zin:
    config_bytes = zin.read("config.json")
    metadata_bytes = zin.read("metadata.json")
    weights_bytes = zin.read("model.weights.h5")
    
config = json.loads(config_bytes.decode("utf-8"))

# 2. Patch config
print("Patching config...")
patch_config(config)

# 3. Create patched zip
print("\nCreating patched zip...")
with zipfile.ZipFile(patched_file, "w") as zout:
    zout.writestr("metadata.json", metadata_bytes)
    zout.writestr("config.json", json.dumps(config).encode("utf-8"))
    zout.writestr("model.weights.h5", weights_bytes)
    
print("Patched model saved to:", patched_file)

# 4. Verify loading of patched model
print("\nVerifying loading of patched model...")
try:
    import tensorflow as tf
    model = tf.keras.models.load_model(patched_file)
    print("SUCCESS: Patched model loaded successfully! Input shape:", model.input_shape)
    
    # 5. Overwrite original model with patched model
    print("\nBacking up original model and replacing with patched model...")
    if not os.path.exists(backup_file):
        os.rename(keras_file, backup_file)
        print("Backup created at:", backup_file)
    else:
        os.remove(keras_file)
    shutil.copy2(patched_file, keras_file)
    print("Original model replaced successfully with patched version!")
except Exception as e:
    import traceback
    print("Verification failed:")
    traceback.print_exc()
