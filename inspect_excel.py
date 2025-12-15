
import pandas as pd

try:
    df = pd.read_excel('영업본부_글로벌플랜트소식지.xlsx')
    print("Columns:", df.columns.tolist())
    print("\nFirst 3 rows:")
    print(df.head(3).to_string())
except Exception as e:
    print(f"Error reading excel: {e}")
