def generate_shap_values():
    """
    In production, this would use the `shap` library:
    explainer = shap.TreeExplainer(xgboost_model)
    shap_values = explainer.shap_values(X)
    """
    return [
        {"feature": "Rainfall (mm)", "impact": 0.28},
        {"feature": "River Discharge", "impact": 0.21},
        {"feature": "Distance to River", "impact": 0.15},
        {"feature": "Drainage Density", "impact": 0.07},
        {"feature": "Elevation", "impact": -0.12},
        {"feature": "Population Density", "impact": 0.06}
    ]