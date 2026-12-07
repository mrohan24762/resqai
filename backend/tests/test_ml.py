import pytest
from app.ml.preprocessor import clean_text
from app.ml.classifier import classifier_service
from app.ml.extractor import extract_information

def test_text_cleaning():
    raw = "HELP!! Severe flood near lake... water level NOT receding!!!"
    cleaned = clean_text(raw)
    assert "not" in cleaned
    assert "flood" in cleaned
    assert "!" not in cleaned

def test_classifier_prediction():
    res = classifier_service.predict("Huge fire in factory, toxic flames spreading rapidly")
    assert res["predicted_category"] == "Fire"
    assert res["model_score"] > 0.40

def test_information_extraction():
    desc = "Injured person stranded on terrace due to flood water, urgently needs ambulance and boat"
    ext = extract_information(desc)
    assert ext["assistance_needs"]["medical"] is True
    assert ext["assistance_needs"]["rescue"] is True
    assert ext["assistance_needs"]["fire"] is False
