import pandas as pd
import json
import os
import random

# City Coordinate Mapping (Major cities for exhibitions)
CITY_COORDS = {
    # 러시아
    "모스크바": {"lat": 55.7558, "lng": 37.6173, "country": "러시아"},
    "옴스크": {"lat": 54.9885, "lng": 73.3242, "country": "러시아"},
    "상트페테르부르크": {"lat": 59.9343, "lng": 30.3351, "country": "러시아"},
    "볼고그라드": {"lat": 48.7080, "lng": 44.5133, "country": "러시아"},
    
    # 카자흐스탄
    "알마티": {"lat": 43.2220, "lng": 76.8512, "country": "카자흐스탄"},
    "파블로다르": {"lat": 52.2873, "lng": 76.9674, "country": "카자흐스탄"},
    "아스타나": {"lat": 51.1694, "lng": 71.4491, "country": "카자흐스탄"},
    
    # 폴란드
    "바르샤바": {"lat": 52.2297, "lng": 21.0122, "country": "폴란드"},
    "키엘체": {"lat": 50.8661, "lng": 20.6286, "country": "폴란드"},
    
    # 우크라이나
    "키예프": {"lat": 50.4501, "lng": 30.5234, "country": "우크라이나"},
    
    # 우즈베키스탄
    "타슈켄트": {"lat": 41.2995, "lng": 69.2401, "country": "우즈베키스탄"},
    
    # 아르메니아
    "예레반": {"lat": 40.1792, "lng": 44.4991, "country": "아르메니아"},
    
    # 터키
    "이스탄불": {"lat": 41.0082, "lng": 28.9784, "country": "터키"},
    "앙카라": {"lat": 39.9334, "lng": 32.8597, "country": "터키"},
    
    # 독일
    "뮌헨": {"lat": 48.1351, "lng": 11.5820, "country": "독일"},
    "하노버": {"lat": 52.3759, "lng": 9.7320, "country": "독일"},
    "뒤셀도르프": {"lat": 51.2277, "lng": 6.7735, "country": "독일"},
    "오펜부르크": {"lat": 48.4726, "lng": 7.9426, "country": "독일"},
    "함부르크": {"lat": 53.5511, "lng": 9.9937, "country": "독일"},
    
    # 프랑스
    "파리": {"lat": 48.8566, "lng": 2.3522, "country": "프랑스"},
    "리옹": {"lat": 45.7640, "lng": 4.8357, "country": "프랑스"},
    
    # 영국
    "런던": {"lat": 51.5074, "lng": -0.1278, "country": "영국"},
    "버밍엄": {"lat": 52.4862, "lng": -1.8904, "country": "영국"},
    
    # 미국
    "휴스턴": {"lat": 29.7604, "lng": -95.3698, "country": "미국"},
    "라스베이거스": {"lat": 36.1699, "lng": -115.1398, "country": "미국"},
    "뉴올리언스": {"lat": 29.9511, "lng": -90.0715, "country": "미국"},
    "샌안토니오": {"lat": 29.4241, "lng": -98.4936, "country": "미국"},
    
    # 아랍에미리트
    "두바이": {"lat": 25.2048, "lng": 55.2708, "country": "아랍에미리트"},
    "아부다비": {"lat": 24.4539, "lng": 54.3773, "country": "아랍에미리트"},
    
    # 사우디아라비아
    "리야드": {"lat": 24.7136, "lng": 46.6753, "country": "사우디아라비아"},
    "제다": {"lat": 21.5433, "lng": 39.1728, "country": "사우디아라비아"},
    
    # 카타르
    "도하": {"lat": 25.2854, "lng": 51.5310, "country": "카타르"},
    
    # 인도
    "뉴델리": {"lat": 28.6139, "lng": 77.2090, "country": "인도"},
    "뭄바이": {"lat": 19.0760, "lng": 72.8777, "country": "인도"},
    
    # 중국
    "베이징": {"lat": 39.9042, "lng": 116.4074, "country": "중국"},
    "상하이": {"lat": 31.2304, "lng": 121.4737, "country": "중국"},
    
    # 일본
    "도쿄": {"lat": 35.6762, "lng": 139.6503, "country": "일본"},
    "오사카": {"lat": 34.6937, "lng": 135.5023, "country": "일본"},
    "요코하마": {"lat": 35.4437, "lng": 139.6380, "country": "일본"},
    
    # 한국
    "서울": {"lat": 37.5665, "lng": 126.9780, "country": "한국"},
    "부산": {"lat": 35.1796, "lng": 129.0756, "country": "한국"},
    
    # 체코
    "프라하": {"lat": 50.0755, "lng": 14.4378, "country": "체코"},
    
    # 이탈리아
    "리미니": {"lat": 44.0678, "lng": 12.5695, "country": "이탈리아"},
    "이탈리아": {"lat": 41.8719, "lng": 12.5674, "country": "이탈리아"},  # 로마 좌표
    
    # 핀란드
    "탐페레": {"lat": 61.4978, "lng": 23.7610, "country": "핀란드"},
    
    # 노르웨이
    "스타방에르": {"lat": 58.9700, "lng": 5.7331, "country": "노르웨이"},
    
    # 에콰도르
    "이위배스퀼래": {"lat": -0.9500, "lng": -79.6500, "country": "에콰도르"},  # Ibarra 근처
}

def process_exhibition_data():
    try:
        # Load Excel
        excel_file = '영업본부_전시회.xlsx'
        if not os.path.exists(excel_file):
            print(f"Error: {excel_file} not found.")
            return

        df = pd.read_excel(excel_file)
        
        # Process data
        data = []
        for index, row in df.iterrows():
            exhibition_name = row['전시회 명']
            dates = row['개최 기간']
            location = row['국가 / 도시']
            category = row['산업 분야']
            description = row['전시회 개요']
            
            # Parse location (format: "국가 / 도시")
            if ' / ' in str(location):
                country, city = location.split(' / ')
                country = country.strip()
                city = city.strip()
            else:
                country = str(location).strip()
                city = country
            
            # Get coordinates
            if city in CITY_COORDS:
                coords = CITY_COORDS[city]
                # Add small jitter to prevent exact overlap
                lat_jitter = random.uniform(-0.3, 0.3)
                lng_jitter = random.uniform(-0.3, 0.3)
                
                data.append({
                    "id": index,
                    "name": exhibition_name,
                    "dates": dates,
                    "country": country,
                    "city": city,
                    "category": category,
                    "description": description,
                    "lat": coords['lat'] + lat_jitter,
                    "lng": coords['lng'] + lng_jitter
                })
            else:
                print(f"Warning: No coordinates found for {city}. Skipping.")

        # Ensure output directory exists
        output_dir = 'frontend/public'
        os.makedirs(output_dir, exist_ok=True)
        
        output_file = os.path.join(output_dir, 'exhibitions.json')
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            
        print(f"Successfully exported {len(data)} exhibitions to {output_file}")
        
    except Exception as e:
        print(f"An error occurred: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    process_exhibition_data()
