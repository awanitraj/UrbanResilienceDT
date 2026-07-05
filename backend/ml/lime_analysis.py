def generate_lime_explanation(sensor_data: dict):
    """
    In a production environment, this uses the `lime` library:
    explainer = lime.lime_tabular.LimeTabularExplainer(...)
    exp = explainer.explain_instance(data_row, xgboost_model.predict_proba)
    """
    
    # Extracting the values passed from the live API
    rainfall = sensor_data.get("rainfall_mm", 142.6)
    river_discharge = sensor_data.get("river_water_level_m", 6.4) * 128 # Mocking cumecs

    # Simulating the LIME localized feature contribution output
    return {
        "instance_prediction": "High Risk",
        "probability": 0.87,
        "feature_contributions": [
            {"feature": f"Rainfall ({rainfall} mm)", "contribution": "+0.28", "effect": "increases_risk"},
            {"feature": f"River Discharge ({river_discharge} cumecs)", "contribution": "+0.21", "effect": "increases_risk"},
            {"feature": "Distance to River (0.8 km)", "contribution": "+0.15", "effect": "increases_risk"},
            {"feature": "Drainage Density (2.35 km/sq.km)", "contribution": "+0.07", "effect": "increases_risk"},
            {"feature": "Population Density (5120/sq.km)", "contribution": "+0.06", "effect": "increases_risk"},
            {"feature": "Land Use (Urban)", "contribution": "+0.03", "effect": "increases_risk"},
            {"feature": "Soil Type (Clay)", "contribution": "+0.01", "effect": "increases_risk"},
            {"feature": "NDVI (0.22)", "contribution": "-0.04", "effect": "decreases_risk"},
            {"feature": "Slope (1.3 degrees)", "contribution": "-0.08", "effect": "decreases_risk"},
            {"feature": "Elevation (18.7 m)", "contribution": "-0.12", "effect": "decreases_risk"}
        ]
    }