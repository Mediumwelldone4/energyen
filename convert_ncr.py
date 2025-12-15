import pandas as pd
import json
import numpy as np

# NCR_LIST 엑셀 파일 읽기
excel_file = 'NCR_LIST_ENERGYEN_Antigravity.xlsx'
df = pd.read_excel(excel_file)

print(f"📋 엑셀 파일 전체 데이터 개수: {len(df)}개")

# 모든 데이터 추출
df_all = df.copy()

# NaN과 NaT 값을 None으로 변환
df_all = df_all.replace({np.nan: None, pd.NaT: None})

# JSON 변환
ncr_data = df_all.to_dict('records')

# JSON 파일로 저장
output_file = 'NCR.json'
with open(output_file, 'w', encoding='utf-8') as f:
    json.dump(ncr_data, f, ensure_ascii=False, indent=2, default=str)

print(f"✅ {len(ncr_data)}개의 NCR 데이터를 {output_file}에 저장했습니다.")

# frontend/public에도 복사
import shutil
shutil.copy(output_file, 'frontend/public/ncr.json')
print(f"✅ frontend/public/ncr.json에 복사 완료")

# 통계 출력
print(f"\n📊 데이터 통계:")
print(f"   - 총 데이터: {len(ncr_data)}개")
print(f"   - 1-50번: 초기 데이터")
print(f"   - 51-100번: 1차 추가")
print(f"   - 101-150번: 2차 추가")
print(f"   - 151-{len(ncr_data)}번: 3차 추가 (전체 완료)")

# 상태별 통계
status_counts = {}
for item in ncr_data:
    status = item.get('현황', '미분류')
    status_counts[status] = status_counts.get(status, 0) + 1

print(f"\n📈 상태별 통계:")
for status, count in sorted(status_counts.items()):
    print(f"   - {status}: {count}개")

# 고객사별 통계 (상위 15개)
customer_counts = {}
for item in ncr_data:
    customer = item.get('고객사', '미분류')
    if customer:
        customer_counts[customer] = customer_counts.get(customer, 0) + 1

print(f"\n🏢 주요 고객사 (상위 15개):")
for customer, count in sorted(customer_counts.items(), key=lambda x: x[1], reverse=True)[:15]:
    print(f"   - {customer}: {count}개")

# 연도별 통계
year_counts = {}
for item in ncr_data:
    receipt_date = item.get('접수일')
    if receipt_date:
        try:
            year = receipt_date.split('-')[0]
            year_counts[year] = year_counts.get(year, 0) + 1
        except:
            pass

if year_counts:
    print(f"\n📅 연도별 통계:")
    for year, count in sorted(year_counts.items()):
        print(f"   - {year}년: {count}개")

print(f"\n✨ 전체 {len(ncr_data)}개의 NCR 데이터 준비 완료!")
print(f"📄 페이지 수: {(len(ncr_data) + 9) // 10}페이지 (10개씩)")
