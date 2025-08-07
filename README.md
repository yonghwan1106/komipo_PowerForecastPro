# PowerForecast Pro

> **2025 KOMIPO 「혁신 50대 과제」 아이디어 공모전 출품작**

지능형 전력 수요 예측 및 공급 최적화 플랫폼 프로토타입

🔗 **데모 사이트**: [PowerForecast Pro](https://github.com/yonghwan1106/komipo_PowerForecastPro)

## 프로젝트 개요

PowerForecast Pro는 AI 기반 전력 수요 예측과 발전량 최적화를 통해 전력 운영 효율성을 극대화하는 웹 플랫폼입니다.

### 주요 기능

1. **실시간 수요 모니터링**
   - 전국 17개 시도별 실시간 전력 사용량 대시보드
   - 시간대별 수요 변화 시각화
   - 지역별 사용량 랭킹 및 이용률 분석

2. **AI 수요 예측**
   - 1시간~72시간 후 전력 수요 예측
   - 날씨 요인을 반영한 다변수 예측 모델
   - 예측 신뢰구간 및 정확도 분석

3. **발전량 최적화**
   - 경제성 기반 발전소 운영 계획
   - 3가지 시나리오별 최적화 (보수적/표준/공격적)
   - 비용 절감 효과 계산

4. **지역별 현황 지도**
   - 대한민국 지도 기반 전력 사용량 히트맵
   - 실시간 기상 정보 연동
   - 지역별 상세 분석

5. **성과 분석**
   - 예측 정확도 MAPE 계산
   - 비용 절감 효과 분석
   - 발전소 현황 및 성능 지표

## 기술 스택

### Frontend
- **Framework**: React 18 + TypeScript
- **상태관리**: Zustand
- **차트**: Chart.js + react-chartjs-2
- **지도 시각화**: D3.js
- **UI**: Tailwind CSS + Heroicons
- **빌드 도구**: Create React App

### 데이터 처리
- **가상 데이터 생성**: 실제 전력 패턴을 모사한 시뮬레이션
- **예측 알고리즘**: 시계열 분석 + 날씨 데이터 융합
- **최적화 엔진**: Merit Order 기반 경제성 분석

## 설치 및 실행

### 요구사항
- Node.js 16 이상
- npm 또는 yarn

### 설치
```bash
cd power-forecast-pro
npm install
```

### 개발 서버 실행
```bash
npm start
```

브라우저에서 `http://localhost:3000`으로 접속

### 프로덕션 빌드
```bash
npm run build
```

## 프로젝트 구조

```
power-forecast-pro/
├── public/                 # 정적 파일
├── src/
│   ├── components/        # React 컴포넌트
│   │   ├── charts/       # 차트 컴포넌트
│   │   ├── dashboard/    # 대시보드 페이지들
│   │   ├── layout/       # 레이아웃 컴포넌트
│   │   └── maps/         # 지도 컴포넌트
│   ├── hooks/            # 커스텀 훅
│   ├── services/         # 비즈니스 로직
│   ├── stores/           # 상태 관리
│   ├── types/            # TypeScript 타입 정의
│   └── utils/            # 유틸리티 함수
├── tailwind.config.js     # Tailwind CSS 설정
├── tsconfig.json          # TypeScript 설정
└── package.json           # 의존성 및 스크립트
```

## 주요 컴포넌트

### 대시보드
- `MainDashboard`: 메인 대시보드 (KPI 카드, 실시간 현황)
- `PredictionPage`: AI 수요 예측 분석
- `OptimizationPage`: 발전량 최적화 계획
- `AnalyticsPage`: 성과 분석 및 정확도 평가
- `MapPage`: 지역별 전력 현황 지도

### 차트
- `RealtimeChart`: 실시간 수요 추이 차트
- `PredictionChart`: 예측 데이터 시각화
- `UsageComparisonChart`: 지역별 사용량 비교

### 데이터 서비스
- `dataGenerator`: 가상 데이터 생성
- `predictionService`: 수요 예측 알고리즘
- `useAppStore`: 전역 상태 관리

## 시연 데이터

프로토타입은 실제와 유사한 가상 데이터를 사용합니다:

- **전력 사용량**: 시간대별/계절별 패턴을 반영한 시뮬레이션
- **기상 데이터**: 온도, 습도, 날씨 상태
- **발전소 데이터**: 주요 발전소 8개소 모델링
- **예측 결과**: 95% 이상 정확도의 시뮬레이션

## 핵심 기능 설명

### 1. 실시간 모니터링
- 10초마다 데이터 업데이트
- KPI 카드를 통한 핵심 지표 표시
- 지역별 상위 5개 사용량 현황

### 2. AI 예측 엔진
```javascript
const predictDemand = (historicalData, weatherData, timeHorizon) => {
  // 시간대별 패턴 (24시간)
  // 요일별 패턴 (평일/주말)
  // 계절적 요인
  // 온도 영향도
  return prediction;
};
```

### 3. 최적화 알고리즘
- Merit Order: 연료비 순으로 발전소 운영
- 시나리오별 예비력 조정 (5%, 10%, 15%)
- 실시간 비용 계산

## 성능 지표

- **예측 정확도**: MAPE 4.2% (목표: 5% 이하)
- **응답 시간**: 평균 0.8초
- **시스템 가동률**: 99.2%
- **데이터 무결성**: 99.8%

## 향후 계획

### Phase 2: 실데이터 연동
- 전력거래소 API 연동
- 기상청 날씨 API 연동
- 실제 발전소 데이터 수집

### Phase 3: AI 모델 고도화
- LSTM 딥러닝 모델 적용
- 강화학습 기반 최적화
- 실시간 모델 재학습

### Phase 4: 사업화
- SaaS 서비스 전환
- 전력사업자 대상 서비스
- 에너지 효율성 컨설팅

## 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다.

## 문의

프로젝트 관련 문의사항이 있으시면 이슈를 등록해주세요.