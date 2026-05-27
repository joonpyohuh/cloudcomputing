# MediNoti AI · 병원용 스마트 노티 솔루션

클라우드 컴퓨팅 발표용 인터랙티브 사이트입니다.

## 개요
- 간호사의 음성(STT) 노티를 AI(AWS Bedrock)가 자동으로 비식별화 · 요약 · 분류하는 시스템
- 온프레미스급 보안 (VPC PrivateLink · KMS 종단간 암호화 · Zero Data Retention)

## 구조
- `index.html` · 메인 페이지
- `styles.css` · 스타일
- `script.js` · 인터랙션 (스크롤, 데모, 아키텍처 스텝)

## 로컬 실행
정적 사이트이므로 별도 빌드 없이 `index.html`을 브라우저로 열거나, 간단한 정적 서버로 실행할 수 있습니다.

```bash
npx serve .
```

## 배포 (Vercel)
이 저장소를 Vercel 프로젝트에 연결하면 자동으로 정적 사이트로 배포됩니다. 별도 빌드 설정은 필요 없습니다.
