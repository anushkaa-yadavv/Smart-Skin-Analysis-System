import json
from pathlib import Path
from functools import lru_cache

import torch
import torch.nn as nn
from PIL import Image, UnidentifiedImageError
from torchvision import models, transforms


MODEL_DIR = Path(__file__).resolve().parents[2] / "models" / "skin_model"
WEIGHTS_PATH = MODEL_DIR / "skin_efficientnet_b0_final.pth"
CONFIG_PATH = MODEL_DIR / "model_config.json"


@lru_cache(maxsize=1)
def load_skin_model():
    if not WEIGHTS_PATH.exists() or not CONFIG_PATH.exists():
        raise RuntimeError("Skin model files are missing.")

    with CONFIG_PATH.open("r", encoding="utf-8") as f:
        config = json.load(f)

    if config["architecture"] != "EfficientNet-B0":
        raise RuntimeError("Unsupported model architecture.")

    classes = config["classes"]
    if classes != ["dry", "normal", "oily"]:
        raise RuntimeError("Unexpected model class order.")

    model = models.efficientnet_b0(weights=None)
    model.classifier = nn.Sequential(
        nn.Dropout(p=0.3),
        nn.Linear(model.classifier[1].in_features, len(classes))
    )

    state_dict = torch.load(
        WEIGHTS_PATH,
        map_location="cpu",
        weights_only=True
    )
    model.load_state_dict(state_dict)
    model.eval()

    preprocess = transforms.Compose([
        transforms.Resize((config["input_size"], config["input_size"])),
        transforms.ToTensor(),
        transforms.Normalize(
            mean=config["mean"],
            std=config["std"]
        )
    ])

    return model, preprocess, classes


def predict_skin_type(image_bytes: bytes) -> dict:
    model, preprocess, classes = load_skin_model()

    try:
        from io import BytesIO

        with Image.open(BytesIO(image_bytes)) as image:
            image = image.convert("RGB")
            tensor = preprocess(image).unsqueeze(0)

    except (UnidentifiedImageError, OSError, ValueError):
        raise ValueError("The uploaded file is not a valid image.")

    with torch.inference_mode():
        logits = model(tensor)
        probabilities = torch.softmax(logits, dim=1)[0]

    scores = {
        name.capitalize(): round(float(prob) * 100, 2)
        for name, prob in zip(classes, probabilities)
    }

    predicted_index = int(torch.argmax(probabilities).item())
    predicted_type = classes[predicted_index].capitalize()
    model_score = round(float(probabilities[predicted_index]) * 100, 2)

    return {
        "predicted_skin_type": predicted_type,
        "model_score_percent": model_score,
        "class_scores": scores,
        "disclaimer": (
            "This AI estimate is for educational skin-wellness purposes "
            "only and is not a medical diagnosis."
        )
    }
