import pandas as pd

try:
    df = pd.read_excel('영업본부_전시회.xlsx')
    print("Columns:", df.columns.tolist())
    print("\nFirst 5 rows:")
    print(df.head(5).to_string())
    print(f"\nTotal rows: {len(df)}")
except Exception as e:
    print(f"Error reading excel: {e}")
