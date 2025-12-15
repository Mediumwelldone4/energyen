
import pandas as pd
import json
import os
import random

# Country Coordinate Mapping (Approximate Lat/Lon)
COUNTRY_COORDS = {
    "카타르": {"lat": 25.3548, "lng": 51.1839},
    "이집트": {"lat": 26.8206, "lng": 30.8025},
    "태국": {"lat": 15.8700, "lng": 100.9925},
    "한국": {"lat": 35.9078, "lng": 127.7669},
    "대한민국": {"lat": 35.9078, "lng": 127.7669},
    "사우디아라비아": {"lat": 23.8859, "lng": 45.0792},
    "아랍에미리트": {"lat": 23.4241, "lng": 53.8478},
    "미국": {"lat": 37.0902, "lng": -95.7129},
    "인도네시아": {"lat": -0.7893, "lng": 113.9213},
    "베트남": {"lat": 14.0583, "lng": 108.2772},
    "필리핀": {"lat": 12.8797, "lng": 121.7740},
    "말레이시아": {"lat": 4.2105, "lng": 101.9758},
    "인도": {"lat": 20.5937, "lng": 78.9629},
    "호주": {"lat": -25.2744, "lng": 133.7751},
    "캐나다": {"lat": 56.1304, "lng": -106.3468},
    "멕시코": {"lat": 23.6345, "lng": -102.5528},
    "브라질": {"lat": -14.2350, "lng": -51.9253},
    "칠레": {"lat": -35.6751, "lng": -71.5430},
    "영국": {"lat": 55.3781, "lng": -3.4360},
    "독일": {"lat": 51.1657, "lng": 10.4515},
    "프랑스": {"lat": 46.2276, "lng": 2.2137},
    "파키스탄": {"lat": 30.3753, "lng": 69.3451},
    "아일랜드": {"lat": 53.1424, "lng": -7.6921},
    "핀란드": {"lat": 61.9241, "lng": 25.7482},
    "체코": {"lat": 49.8175, "lng": 15.4730},
    "불가리아": {"lat": 42.7339, "lng": 25.4858}
}

def process_data():
    try:
        # Load Excel
        excel_file = '영업본부_글로벌플랜트소식지.xlsx'
        if not os.path.exists(excel_file):
            print(f"Error: {excel_file} not found.")
            return

        df = pd.read_excel(excel_file)
        
        # Select relevant columns and rename for convenience
        # Assuming columns: '날짜', 'No.', '국가', '프로젝트명', '사업 단계(Status)'
        data = []
        for index, row in df.iterrows():
            country = row['국가']
            project = row['프로젝트명']
            status = row['사업 단계(Status)']
            
            # Get coordinates
            if country in COUNTRY_COORDS:
                coords = COUNTRY_COORDS[country]
                
                # Add jitter (approx +/- 20-30km) to separate markers in same country
                # 0.5 degrees is roughly 55km. Using 0.05 to 0.5 range for visibility.
                lat_jitter = random.uniform(-1.5, 1.5)
                lng_jitter = random.uniform(-1.5, 1.5)
                
                data.append({
                    "id": index,
                    "country": country,
                    "project": project,
                    "status": status,
                    "lat": coords['lat'] + lat_jitter,
                    "lng": coords['lng'] + lng_jitter
                })
            else:
                print(f"Warning: No coordinates found for {country}. Skipping.")

        # Ensure output directory exists
        output_dir = 'frontend/public'
        os.makedirs(output_dir, exist_ok=True)
        
        output_file = os.path.join(output_dir, 'projects.json')
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            
        print(f"Successfully exported {len(data)} projects to {output_file}")
        
    except Exception as e:
        print(f"An error occurred: {e}")

if __name__ == "__main__":
    process_data()
