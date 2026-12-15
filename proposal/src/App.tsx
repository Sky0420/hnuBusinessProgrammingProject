import { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  BookOpen,
  Brain,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Cloud,
  Code2,
  FileCheck2,
  FileText,
  Flame,
  GraduationCap,
  Layers3,
  Lightbulb,
  Menu,
  MessageCircle,
  Minus,
  NotebookPen,
  Puzzle,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Upload,
  X,
  Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import './App.css'

type IconType = LucideIcon

const navigation = [
  { label: '서비스 소개', href: '#solution' },
  { label: '주요 기능', href: '#features' },
  { label: '이용 방법', href: '#process' },
  { label: '요금제', href: '#pricing' },
]

const problems: { icon: IconType; title: string; description: string }[] = [
  {
    icon: Clock3,
    title: '문제 만드는 데 쓰는 시간',
    description: '자료를 읽고 문제를 직접 만들다 보면 정작 공부할 시간이 줄어들어요.',
  },
  {
    icon: Layers3,
    title: '계획만큼 이어지지 않는 복습',
    description: '무엇을 언제 다시 봐야 할지 놓쳐 배운 내용을 금세 잊곤 해요.',
  },
  {
    icon: Target,
    title: '흩어져 있는 오답과 취약 개념',
    description: '틀린 문제는 쌓이지만 반복해서 틀리는 이유를 찾기 어려워요.',
  },
  {
    icon: Puzzle,
    title: '나에게 맞지 않는 학습자료',
    description: '획일적인 문제와 해설만으로는 현재 내 수준을 채우기 어려워요.',
  },
]

const features: {
  icon: IconType
  number: string
  title: string
  description: string
  preview: 'upload' | 'question' | 'answer' | 'wrong' | 'review' | 'stats'
}[] = [
  {
    icon: Upload,
    number: '01',
    title: '학습자료 업로드',
    description: '강의안과 교재 PDF를 올리면 학습의 시작점이 마련돼요.',
    preview: 'upload',
  },
  {
    icon: Sparkles,
    number: '02',
    title: 'AI 문제 생성',
    description: '자료의 핵심 내용을 바탕으로 다양한 유형의 문제를 구성해요.',
    preview: 'question',
  },
  {
    icon: CheckCircle2,
    number: '03',
    title: '문제 풀이와 해설',
    description: '답을 확인하고, 정답과 함께 핵심 해설을 살펴보세요.',
    preview: 'answer',
  },
  {
    icon: NotebookPen,
    number: '04',
    title: '오답노트',
    description: '틀린 문제와 취약 개념을 한곳에 모아 다시 확인할 수 있어요.',
    preview: 'wrong',
  },
  {
    icon: Flame,
    number: '05',
    title: '매일 맞춤 복습',
    description: '복습 주기에 맞춰 오늘 다시 볼 문제를 제안해요.',
    preview: 'review',
  },
  {
    icon: BarChart3,
    number: '06',
    title: '학습 통계',
    description: '정답률과 학습량을 돌아보며 나만의 진도를 확인해요.',
    preview: 'stats',
  },
]

const steps: { icon: IconType; title: string; description: string }[] = [
  { icon: GraduationCap, title: '가입 및 로그인', description: '나만의 학습 공간 만들기' },
  { icon: FileText, title: 'PDF 자료 업로드', description: '강의안과 교재 등록하기' },
  { icon: Brain, title: 'AI 자료 분석', description: '핵심 내용을 파악하기' },
  { icon: Sparkles, title: '문제 자동 생성', description: '자료 기반 문제 준비하기' },
  { icon: CheckCircle2, title: '풀이와 채점', description: '문제를 풀고 해설 보기' },
  { icon: NotebookPen, title: '오답 기록', description: '취약 개념을 모아두기' },
  { icon: Flame, title: '매일 맞춤 복습', description: '꾸준히 다시 학습하기' },
]

const technologies: { icon: IconType; name: string; role: string; tone: string }[] = [
  { icon: Code2, name: 'React', role: '웹 프론트엔드', tone: 'blue' },
  { icon: ShieldCheck, name: 'TypeScript', role: '코드 안정성', tone: 'indigo' },
  { icon: Layers3, name: 'Tailwind CSS', role: 'UI 디자인', tone: 'cyan' },
  { icon: Cloud, name: 'Supabase', role: '회원·데이터 관리', tone: 'green' },
  { icon: FileCheck2, name: 'PDF.js', role: 'PDF 텍스트 추출', tone: 'orange' },
  { icon: Brain, name: 'OpenAI API', role: 'AI 문제 생성', tone: 'violet' },
  { icon: Rocket, name: 'Vercel', role: '웹사이트 배포', tone: 'dark' },
]

const roadmap: { phase: string; timing: string; title: string; description: string; icon: IconType }[] = [
  {
    phase: 'PHASE 01',
    timing: '기본 서비스',
    title: '나만의 학습 루틴 만들기',
    description: 'PDF 기반 문제 생성과 오답·복습 관리',
    icon: BookOpen,
  },
  {
    phase: 'PHASE 02',
    timing: '학습 경험 확장',
    title: '더 깊이 이해하기',
    description: 'AI 개인 튜터와 서술형·응용문제',
    icon: Lightbulb,
  },
  {
    phase: 'PHASE 03',
    timing: '함께 성장하기',
    title: '친구와 공부의 동기 더하기',
    description: '학습 그룹과 친구 간 학습 경쟁',
    icon: Trophy,
  },
  {
    phase: 'PHASE 04',
    timing: '언제 어디서나',
    title: '손안에서도 이어지는 공부',
    description: '모바일 앱으로 학습 경험 확장',
    icon: Zap,
  },
]

function ProductPreview({ type }: { type: (typeof features)[number]['preview'] }) {
  if (type === 'upload') {
    return (
      <div className="preview-upload">
        <div className="file-icon"><FileText size={20} /></div>
        <div className="file-copy"><strong>경영학개론_05주차.pdf</strong><span>PDF · 2.4 MB</span></div>
        <CheckCircle2 className="file-check" size={18} />
        <div className="upload-progress"><span /></div>
      </div>
    )
  }

  if (type === 'question') {
    return (
      <div className="preview-question">
        <div className="question-label"><span>객관식</span><span>1 / 10</span></div>
        <strong>학습 내용을 가장 잘 설명하는 것은?</strong>
        <div className="answer-option"><span>01</span>핵심 개념을 이해하고 적용한다</div>
        <div className="answer-option muted"><span>02</span>정답을 외우는 데 집중한다</div>
      </div>
    )
  }

  if (type === 'answer') {
    return (
      <div className="preview-result">
        <div className="result-check"><Check size={19} /></div>
        <div><span>정답이에요!</span><strong>핵심 개념을 잘 이해했어요.</strong></div>
        <span className="result-score">+10 XP</span>
      </div>
    )
  }

  if (type === 'wrong') {
    return (
      <div className="preview-wrong">
        <span className="wrong-tag">다시 확인해요</span>
        <strong>수요·공급의 균형</strong>
        <span className="wrong-line"><i />균형 가격의 변화</span>
        <span className="wrong-line"><i />시장 변화 요인</span>
      </div>
    )
  }

  if (type === 'review') {
    return (
      <div className="preview-review">
        <div className="review-top"><span>오늘의 복습</span><span className="review-count">3문제</span></div>
        <div className="review-progress"><i /></div>
        <div className="review-bottom"><span>복습하면 기억이 오래가요</span><ArrowRight size={15} /></div>
      </div>
    )
  }

  return (
    <div className="preview-stats">
      <div className="stats-summary"><span>이번 주 정답률</span><strong>86<small>%</small></strong><em>지난주보다 8% 상승</em></div>
      <div className="mini-chart" aria-label="요일별 학습량 그래프">
        {[35, 54, 43, 74, 58, 91, 67].map((height, index) => (
          <span key={index} style={{ height: `${height}%` }} className={index === 5 ? 'active' : ''} />
        ))}
      </div>
    </div>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [showNotice, setShowNotice] = useState(false)

  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>('.reveal')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 },
    )

    items.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!showNotice) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowNotice(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showNotice])

  const openNotice = () => setShowNotice(true)

  return (
    <>
      <header className="site-header">
        <div className="header-inner mx-auto max-w-[1180px]">
          <a className="brand" href="#home" aria-label="AI Study Mate 홈">
            <span className="brand-mark"><Sparkles size={18} strokeWidth={2.5} /></span>
            <span>AI Study <b>Mate</b></span>
          </a>
          <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="주요 메뉴">
            {navigation.map((item) => (
              <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</a>
            ))}
            <button className="mobile-start" onClick={() => { setMenuOpen(false); openNotice() }}>학습 시작하기 <ArrowUpRight size={15} /></button>
          </nav>
          <button className="header-cta" onClick={openNotice}>학습 시작하기 <ArrowUpRight size={15} /></button>
          <button
            className="menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? '메뉴 닫기' : '메뉴 열기'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-glow hero-glow-one" />
          <div className="hero-glow hero-glow-two" />
          <div className="hero-inner mx-auto max-w-[1180px]">
            <div className="hero-copy">
              <div className="hero-eyebrow"><span className="eyebrow-dot" /> 나만의 AI 학습 메이트</div>
              <h1>공부는 더 똑똑하게,<br /><span>복습은 더 꾸준하게.</span></h1>
              <p>내 학습자료로 문제를 만들고, 놓치기 쉬운 복습까지.<br className="desktop-break" /> AI Study Mate가 나만의 학습 루틴을 함께 설계해요.</p>
              <div className="hero-actions">
                <a className="button button-primary" href="#solution">서비스 소개 보기 <ArrowRight size={17} /></a>
                <button className="button button-secondary" onClick={openNotice}>학습 시작하기 <ArrowUpRight size={16} /></button>
              </div>
              <div className="hero-footnote"><ShieldCheck size={15} /> 소개 페이지에서 서비스의 기획과 기능을 확인해 보세요.</div>
            </div>
            <div className="hero-product" aria-label="AI 학습 대시보드 미리보기">
              <div className="product-orbit orbit-one" />
              <div className="product-orbit orbit-two" />
              <div className="dashboard-window">
                <div className="dashboard-topbar">
                  <div className="window-dots"><i /><i /><i /></div>
                  <span>내 학습 대시보드</span>
                  <Bell size={15} />
                </div>
                <div className="dashboard-content">
                  <div className="dashboard-greeting"><div><span>월요일, 좋은 아침이에요 ☀️</span><strong>오늘도 한 걸음씩 공부해요</strong></div><div className="avatar">민</div></div>
                  <div className="dashboard-stats">
                    <div className="dash-stat"><span>이번 주 학습</span><strong>4.5<small>시간</small></strong><em><span className="tiny-up">↗</span> 지난주보다 12%</em></div>
                    <div className="dash-stat"><span>평균 정답률</span><strong>86<small>%</small></strong><em><span className="tiny-up">↗</span> 꾸준히 상승 중</em></div>
                    <div className="streak-stat"><div className="streak-flame"><Flame size={18} fill="currentColor" /></div><div><strong>7일 연속</strong><span>학습 루틴 진행 중</span></div></div>
                  </div>
                  <div className="dashboard-lower">
                    <div className="weekly-panel">
                      <div className="panel-title"><strong>주간 학습 리듬</strong><span>이번 주 <ChevronRight size={13} /></span></div>
                      <div className="weekly-chart">
                        {[36, 57, 43, 74, 52, 89, 61].map((height, index) => (
                          <div className="chart-column" key={index}><i style={{ height: `${height}%` }} className={index === 5 ? 'chart-highlight' : ''} /><span>{['월', '화', '수', '목', '금', '토', '일'][index]}</span></div>
                        ))}
                      </div>
                    </div>
                    <div className="today-panel">
                      <div className="panel-title"><strong>오늘의 복습</strong><span className="today-badge">3문제</span></div>
                      <div className="today-item"><span className="today-icon violet"><BookOpen size={14} /></span><span><b>경영학개론</b><small>핵심 개념 복습</small></span><ArrowRight size={14} /></div>
                      <div className="today-item"><span className="today-icon blue"><Brain size={14} /></span><span><b>경제학 기초</b><small>오답 다시 풀기</small></span><ArrowRight size={14} /></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="floating-note note-top"><span className="floating-spark"><Sparkles size={15} /></span><span><b>AI 문제 생성 완료</b><small>내 자료로 12문제 만들었어요</small></span></div>
              <div className="floating-note note-bottom"><span className="floating-check"><Check size={15} /></span><span><b>복습 루틴 달성!</b><small>오늘도 꾸준히 해냈어요</small></span></div>
            </div>
          </div>
          <a className="scroll-cue" href="#problem"><span>아래로 스크롤</span><ArrowDown size={15} /></a>
        </section>

        <section className="problem-section section-pad" id="problem">
          <div className="section-container mx-auto max-w-[1180px]">
            <div className="section-heading centered reveal">
              <span className="section-kicker">WHY STUDY MATE</span>
              <h2>공부는 열심히 하는데,<br /><span className="text-gradient">왜 복습은 늘 어려울까요?</span></h2>
              <p>학생들의 학습 과정에는 꾸준함을 방해하는 작은 불편이 쌓여 있어요.</p>
            </div>
            <div className="problem-grid">
              {problems.map(({ icon: Icon, title, description }, index) => (
                <article className="problem-card reveal" key={title} style={{ transitionDelay: `${index * 70}ms` }}>
                  <span className={`problem-icon problem-icon-${index}`}><Icon size={21} /></span>
                  <span className="problem-number">0{index + 1}</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="solution-section section-pad" id="solution">
          <div className="section-container mx-auto max-w-[1180px]">
            <div className="section-heading reveal">
              <span className="section-kicker">A BETTER WAY TO LEARN</span>
              <h2>내 자료로 시작해,<br /><span className="text-gradient">나만의 학습 루틴으로.</span></h2>
              <p>AI Study Mate는 자료 분석부터 복습 기록까지, 학습의 흐름을 하나로 연결해요.</p>
            </div>
            <div className="solution-layout">
              <div className="solution-compare reveal">
                <div className="compare-column compare-before">
                  <div className="compare-label"><span className="compare-dot" /> 익숙하지만 번거로운 방식</div>
                  <div className="compare-item"><Minus size={16} /><span>문제를 직접 만들고 정리해요</span></div>
                  <div className="compare-item"><Minus size={16} /><span>복습 시점을 놓치기 쉬워요</span></div>
                  <div className="compare-item"><Minus size={16} /><span>취약한 부분을 찾기 어려워요</span></div>
                </div>
                <div className="compare-arrow"><ArrowRight size={19} /></div>
                <div className="compare-column compare-after">
                  <div className="compare-label"><span className="compare-spark"><Sparkles size={13} /></span> AI Study Mate와 함께</div>
                  <div className="compare-item"><Check size={16} /><span>내 자료에서 문제를 생성해요</span></div>
                  <div className="compare-item"><Check size={16} /><span>복습 주기에 맞춰 다시 만나요</span></div>
                  <div className="compare-item"><Check size={16} /><span>오답과 개념을 함께 기록해요</span></div>
                </div>
              </div>
              <div className="solution-values">
                <article className="value-card reveal"><span className="value-icon value-violet"><Brain size={20} /></span><div><h3>내 자료에 꼭 맞는 문제</h3><p>학습자료를 바탕으로 핵심을 점검하는 문제를 만들어요.</p></div><ArrowUpRight size={17} /></article>
                <article className="value-card reveal"><span className="value-icon value-blue"><Target size={20} /></span><div><h3>오답에서 시작하는 복습</h3><p>틀린 문제를 기록해 다시 볼 학습 포인트를 모아요.</p></div><ArrowUpRight size={17} /></article>
                <article className="value-card reveal"><span className="value-icon value-orange"><Flame size={20} /></span><div><h3>매일 이어지는 학습 습관</h3><p>작은 목표와 진행 상황으로 꾸준한 공부를 도와요.</p></div><ArrowUpRight size={17} /></article>
              </div>
            </div>
          </div>
        </section>

        <section className="features-section section-pad" id="features">
          <div className="section-container mx-auto max-w-[1180px]">
            <div className="section-heading centered reveal">
              <span className="section-kicker">BUILT FOR YOUR STUDY FLOW</span>
              <h2>학습의 시작부터 복습까지,<br /><span className="text-gradient">필요한 기능을 한곳에.</span></h2>
              <p>자료를 읽는 데서 끝나지 않고, 다시 꺼내 보는 학습 경험을 만들어요.</p>
            </div>
            <div className="features-grid">
              {features.map(({ icon: Icon, number, title, description, preview }, index) => (
                <article className={`feature-card feature-card-${preview} reveal`} key={number} style={{ transitionDelay: `${(index % 3) * 70}ms` }}>
                  <div className="feature-topline"><span className="feature-icon"><Icon size={18} /></span><span className="feature-number">{number}</span></div>
                  <h3>{title}</h3><p>{description}</p>
                  <div className="feature-preview"><ProductPreview type={preview} /></div>
                </article>
              ))}
            </div>
            <p className="feature-disclaimer"><Sparkles size={14} /> 화면 예시는 서비스 기획을 설명하기 위한 시각화입니다.</p>
          </div>
        </section>

        <section className="process-section section-pad" id="process">
          <div className="section-container mx-auto max-w-[1180px]">
            <div className="section-heading centered reveal">
              <span className="section-kicker">HOW IT WORKS</span>
              <h2>내 자료가 복습 루틴이 되는<br /><span className="text-gradient">7단계 학습 흐름.</span></h2>
              <p>복잡한 준비는 줄이고, 배운 내용을 다시 떠올리는 데 집중해요.</p>
            </div>
            <div className="process-grid">
              {steps.map(({ icon: Icon, title, description }, index) => (
                <div className="process-step reveal" key={title} style={{ transitionDelay: `${index * 45}ms` }}>
                  <div className="process-icon-wrap"><span className="process-number">{String(index + 1).padStart(2, '0')}</span><span className="process-icon"><Icon size={21} /></span></div>
                  <h3>{title}</h3><p>{description}</p>
                  {index < steps.length - 1 && <span className="process-connector"><ArrowRight size={15} /></span>}
                </div>
              ))}
            </div>
            <div className="process-note reveal"><span><Sparkles size={16} /></span><p><b>자료는 문제로, 문제는 나만의 학습 기록으로.</b> 공부의 흐름을 한 번에 이어 보세요.</p></div>
          </div>
        </section>

        <section className="tech-section section-pad" id="technology">
          <div className="section-container mx-auto max-w-[1180px]">
            <div className="section-heading centered reveal">
              <span className="section-kicker">TECHNOLOGY</span>
              <h2>믿을 수 있는 기술로 만드는<br /><span className="text-gradient">매끄러운 학습 경험.</span></h2>
              <p>각 기술이 맡은 역할을 연결해 안정적인 서비스 구조를 설계해요.</p>
            </div>
            <div className="architecture reveal">
              <div className="architecture-flow">
                <div className="arch-node arch-user"><span><GraduationCap size={21} /></span><b>학습자</b><small>PDF 자료 · 풀이</small></div>
                <div className="arch-link"><i /><ChevronRight size={17} /></div>
                <div className="arch-node arch-frontend"><span><Code2 size={21} /></span><b>웹 프론트엔드</b><small>React · TypeScript · Tailwind</small></div>
                <div className="arch-link"><i /><ChevronRight size={17} /></div>
                <div className="arch-services">
                  <div className="arch-node arch-pdf"><span><FileText size={19} /></span><b>자료 분석</b><small>PDF.js</small></div>
                  <div className="arch-node arch-ai"><span><Brain size={19} /></span><b>문제 생성</b><small>OpenAI API</small></div>
                  <div className="arch-node arch-data"><span><Cloud size={19} /></span><b>회원 · 학습 기록</b><small>Supabase</small></div>
                </div>
                <div className="arch-link"><i /><ChevronRight size={17} /></div>
                <div className="arch-node arch-deploy"><span><Rocket size={21} /></span><b>서비스 배포</b><small>Vercel</small></div>
              </div>
              <div className="tech-legend">
                {technologies.map(({ icon: Icon, name, role, tone }) => (
                  <div className="tech-chip" key={name}><span className={`tech-icon tech-${tone}`}><Icon size={16} /></span><span><b>{name}</b><small>{role}</small></span></div>
                ))}
              </div>
            </div>
            <p className="tech-disclaimer reveal">기술 구성은 서비스 기획 기준이며, 실제 구현 과정에서 조정될 수 있습니다.</p>
          </div>
        </section>

        <section className="pricing-section section-pad" id="pricing">
          <div className="section-container mx-auto max-w-[1180px]">
            <div className="section-heading centered reveal">
              <span className="section-kicker">SIMPLE PRICING</span>
              <h2>필요한 만큼 시작하고,<br /><span className="text-gradient">나에게 맞게 확장하세요.</span></h2>
              <p>무료로 시작해 보고, 나에게 맞는 학습 플랜을 선택해요.</p>
            </div>
            <div className="pricing-grid">
              <article className="price-card reveal">
                <div className="plan-title"><span className="plan-icon free-plan-icon"><BookOpen size={19} /></span><div><h3>Free</h3><p>가볍게 시작하는 학습</p></div></div>
                <div className="price-amount"><strong>무료</strong><span>계속 무료</span></div>
                <p className="price-intro">AI Study Mate의 기본 학습 기능을 경험해 보세요.</p>
                <button className="button button-outline" onClick={openNotice}>무료로 시작하기 <ArrowRight size={16} /></button>
                <div className="plan-divider" />
                <ul className="plan-features">
                  <li><Check size={16} />월 30문제 생성</li>
                  <li><Check size={16} />학습자료 1개 등록</li>
                  <li><Check size={16} />기본 오답노트</li>
                  <li><Check size={16} />기본 학습 통계</li>
                </ul>
              </article>
              <article className="price-card reveal">
                <div className="plan-title"><span className="plan-icon student-plan-icon"><GraduationCap size={20} /></span><div><h3>Student</h3><p>꾸준한 복습을 위한 플랜</p></div></div>
                <div className="price-amount"><strong>9,900<span>원</span></strong><span>/ 월</span></div>
                <p className="price-intro">자료와 복습을 확장해 나만의 공부 흐름을 만드세요.</p>
                <button className="button button-outline" onClick={openNotice}>Student 플랜 알아보기 <ArrowRight size={16} /></button>
                <div className="plan-divider" />
                <ul className="plan-features">
                  <li><Check size={16} />월 300문제 생성</li>
                  <li><Check size={16} />학습자료 확장 등록</li>
                  <li><Check size={16} />맞춤형 복습 관리</li>
                  <li><Check size={16} />상세 학습 통계</li>
                  <li><Check size={16} />취약 개념 분석</li>
                </ul>
              </article>
              <article className="price-card price-card-featured reveal">
                <div className="popular-badge"><Sparkles size={13} /> 모든 기능 무제한</div>
                <div className="plan-title"><span className="plan-icon premium-plan-icon"><Zap size={19} /></span><div><h3>Premium</h3><p>제한 없이 깊이 있게 학습</p></div></div>
                <div className="price-amount"><strong>19,900<span>원</span></strong><span>/ 월</span></div>
                <p className="price-intro">문제 생성부터 학습 관리까지 모든 기능을 무제한으로.</p>
                <button className="button button-primary plan-primary" onClick={openNotice}>Premium 플랜 알아보기 <ArrowRight size={16} /></button>
                <div className="plan-divider" />
                <ul className="plan-features">
                  <li><Check size={16} />문제 생성 무제한</li>
                  <li><Check size={16} />학습자료 등록 무제한</li>
                  <li><Check size={16} />맞춤형 복습 무제한</li>
                  <li><Check size={16} />오답노트·통계 무제한</li>
                  <li><Check size={16} />취약 개념 분석 포함</li>
                </ul>
              </article>
            </div>
            <p className="pricing-note reveal"><ShieldCheck size={15} /> 요금은 기획안 기준이며, 실제 출시 시 변경될 수 있습니다.</p>
          </div>
        </section>

        <section className="impact-section section-pad" id="impact">
          <div className="section-container mx-auto max-w-[1180px]">
            <div className="impact-heading reveal">
              <div className="section-heading">
                <span className="section-kicker">THE DIFFERENCE</span>
                <h2>답을 얻는 AI에서,<br /><span className="text-gradient">습관을 만드는 학습으로.</span></h2>
                <p>범용 AI의 편리함에 학습의 맥락과 꾸준함을 더했어요.</p>
              </div>
              <div className="impact-stat"><span className="impact-stat-icon"><BarChart3 size={18} /></span><strong>한곳에서</strong><span>자료 · 문제 · 복습 · 기록</span></div>
            </div>
            <div className="comparison-table-wrap reveal">
              <table className="comparison-table">
                <thead><tr><th>학습 경험</th><th>일반 생성형 AI</th><th className="study-mate-column"><span className="table-brand"><span className="table-brand-icon"><Sparkles size={13} /></span>AI Study Mate</span></th></tr></thead>
                <tbody>
                  <tr><th>학습자료 기반</th><td><span className="table-neutral">직접 맥락을 설명</span></td><td className="study-mate-column"><span className="table-positive"><Check size={15} /> 내 자료를 바탕으로 구성</span></td></tr>
                  <tr><th>문제 풀이 기록</th><td><span className="table-neutral">대화별로 분리</span></td><td className="study-mate-column"><span className="table-positive"><Check size={15} /> 학습 기록으로 누적</span></td></tr>
                  <tr><th>오답·취약 개념</th><td><span className="table-neutral">직접 정리 필요</span></td><td className="study-mate-column"><span className="table-positive"><Check size={15} /> 오답노트로 모아보기</span></td></tr>
                  <tr><th>복습 흐름</th><td><span className="table-neutral">스스로 계획</span></td><td className="study-mate-column"><span className="table-positive"><Check size={15} /> 복습 주기에 맞춰 추천</span></td></tr>
                  <tr><th>학습 진행 확인</th><td><span className="table-neutral">별도 기록 도구 필요</span></td><td className="study-mate-column"><span className="table-positive"><Check size={15} /> 통계로 진도 살펴보기</span></td></tr>
                </tbody>
              </table>
            </div>
            <div className="impact-benefits">
              <div><span><Clock3 size={18} /></span><b>문제 제작 시간은 줄이고</b></div>
              <div><span><Brain size={18} /></span><b>반복 학습을 더하고</b></div>
              <div><span><Target size={18} /></span><b>취약 개념은 선명하게</b></div>
              <div><span><Flame size={18} /></span><b>학습 습관은 꾸준하게</b></div>
            </div>
          </div>
        </section>

        <section className="roadmap-section section-pad" id="roadmap">
          <div className="section-container mx-auto max-w-[1180px]">
            <div className="section-heading centered reveal">
              <span className="section-kicker">WHAT'S NEXT</span>
              <h2>공부의 가능성을 넓히는<br /><span className="text-gradient">다음 단계도 준비하고 있어요.</span></h2>
              <p>더 개인화되고, 함께할 수 있는 학습 경험으로 발전해 나갈게요.</p>
            </div>
            <div className="roadmap-track">
              {roadmap.map(({ phase, timing, title, description, icon: Icon }, index) => (
                <article className="roadmap-card reveal" key={phase} style={{ transitionDelay: `${index * 70}ms` }}>
                  <div className="roadmap-top"><span>{phase}</span><span className="roadmap-icon"><Icon size={19} /></span></div>
                  <span className="roadmap-timing">{timing}</span>
                  <h3>{title}</h3><p>{description}</p>
                  {index < roadmap.length - 1 && <span className="roadmap-link"><ArrowRight size={15} /></span>}
                </article>
              ))}
            </div>
            <p className="roadmap-note"><MessageCircle size={15} /> 향후 발전 방향은 기획 단계의 로드맵으로, 일정과 기능은 달라질 수 있습니다.</p>
          </div>
        </section>

        <section className="closing-section" id="closing">
          <div className="closing-glow" />
          <div className="closing-content reveal">
            <span className="closing-mark"><Sparkles size={21} /></span>
            <span className="section-kicker">YOUR STUDY, YOUR PACE</span>
            <h2>공부는 더 똑똑하게,<br /><span>복습은 더 꾸준하게.</span></h2>
            <p>AI와 함께 만드는 더 나은 학습 습관.<br />나만의 자료로 시작하는 새로운 공부를 만나보세요.</p>
            <button className="button closing-button" onClick={openNotice}>AI Study Mate 알아보기 <ArrowRight size={17} /></button>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-inner mx-auto max-w-[1180px]">
          <div className="footer-brand-row">
            <a className="brand footer-brand" href="#home"><span className="brand-mark"><Sparkles size={17} strokeWidth={2.5} /></span><span>AI Study <b>Mate</b></span></a>
            <p>공부는 더 똑똑하게, 복습은 더 꾸준하게.</p>
          </div>
          <div className="footer-bottom">
            <span>© 2026 AI Study Mate. 기획 소개 페이지입니다.</span>
            <div><a href="#problem">서비스 소개</a><a href="#features">주요 기능</a><a href="#roadmap">발전 방향</a></div>
          </div>
        </div>
      </footer>

      {showNotice && (
        <div className="notice-backdrop" onClick={(event) => { if (event.target === event.currentTarget) setShowNotice(false) }}>
          <div className="notice-dialog" role="dialog" aria-modal="true" aria-labelledby="notice-title">
            <button className="notice-close" onClick={() => setShowNotice(false)} aria-label="안내 닫기"><X size={19} /></button>
            <span className="notice-icon"><Sparkles size={23} /></span>
            <span className="section-kicker">COMING SOON</span>
            <h2 id="notice-title">조금만 기다려 주세요!</h2>
            <p>현재 페이지는 AI Study Mate의 서비스 기획을 소개합니다.<br />실제 학습 기능은 아직 준비 중이에요.</p>
            <button className="button button-primary notice-confirm" onClick={() => setShowNotice(false)}>서비스 소개 더 살펴보기 <ArrowRight size={16} /></button>
          </div>
        </div>
      )}
    </>
  )
}

export default App
