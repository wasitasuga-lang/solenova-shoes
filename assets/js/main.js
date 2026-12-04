/*=====================================================================
  MAIN.JS — ฟังก์ชันหลัก + ลูกเล่นต่างๆ ของเว็บไซต์
=====================================================================*/
// เปิดเอฟเฟกต์เสมอ แม้ Windows จะปิด "Animation effects" ไว้ (เจ้าของเว็บต้องการให้ลูกเล่นแสดงทุกเครื่อง)
const reduceMotion = false
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches

/*=============== PRELOADER ===============*/
// ไม่รอรูปทั้งเว็บ (เดิมรอ window.load ทำให้มือถือค้างหน้าโหลดนาน)
// รอแค่รูปหน้าแรก + ฟอนต์ แต่ไม่เกิน 1.2 วินาที
;(function(){
    const pre = document.getElementById('preloader')
    if (!pre) return
    const hero = document.querySelector('.home__img')
    const heroReady = hero && hero.decode ? hero.decode().catch(() => {}) : Promise.resolve()
    const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()
    const timeout = new Promise(r => setTimeout(r, 1200))
    Promise.race([Promise.all([heroReady, fontsReady]), timeout])
        .then(() => setTimeout(() => pre.classList.add('is-done'), 120))
})()

/*=============== HEADER / PROGRESS / BACK TO TOP ===============*/
const header = document.getElementById('header'),
      progress = document.getElementById('scroll-progress'),
      backTop = document.getElementById('back-top')

let maxScroll = 0
const measureMax = () => { maxScroll = document.documentElement.scrollHeight - window.innerHeight }
measureMax()
window.addEventListener('resize', measureMax, { passive: true })
window.addEventListener('load', measureMax)

function onScroll(){
    const y = window.scrollY
    header.classList.toggle('scroll-header', y >= 50)
    backTop.classList.toggle('is-visible', y >= 500)
    progress.style.transform = `scaleX(${maxScroll > 0 ? Math.min(y / maxScroll, 1) : 0})`
}

// รวมงานตอนเลื่อนจอให้ทำแค่ครั้งเดียวต่อเฟรม
let scrollTicking = false
window.addEventListener('scroll', () => {
    if (scrollTicking) return
    scrollTicking = true
    requestAnimationFrame(() => {
        onScroll()
        scrollActive()
        scrollTicking = false
    })
}, { passive: true })
onScroll()

/*=============== MODALS (services + work) ===============*/
function openModal(modal){
    // รูปในแกลเลอรีโหลดตอนเปิด popup เท่านั้น (ไม่โหลดพร้อมหน้าเว็บ)
    modal.querySelectorAll('img[data-src]').forEach(img => {
        img.src = img.dataset.src
        img.removeAttribute('data-src')
    })
    modal.classList.add('active-modal')
    document.body.style.overflow = 'hidden'
}
function closeModals(){
    document.querySelectorAll('.services__modal.active-modal')
        .forEach(m => m.classList.remove('active-modal'))
    document.body.style.overflow = ''
}

// ย้าย modal ไปไว้ที่ body เพื่อไม่ให้ transform/blur ของการ์ดไปจำกัดตำแหน่ง position: fixed
document.querySelectorAll('.services__button').forEach(btn => {
    const card = btn.closest('.services__card, .work__card')
    const modal = card && card.querySelector('.services__modal')
    if (!modal) return
    document.body.appendChild(modal)
    btn.addEventListener('click', () => openModal(modal))
})
document.querySelectorAll('.services__modal-close').forEach(c => c.addEventListener('click', closeModals))
document.querySelectorAll('.services__modal').forEach(m => {
    m.addEventListener('click', e => { if (e.target === m) closeModals() })
})

/*=============== LIGHTBOX (ขยายรูปในผลงาน) ===============*/
const lightbox = document.createElement('div')
lightbox.className = 'lightbox'
lightbox.innerHTML = '<img alt="">'
document.body.appendChild(lightbox)
const lightImg = lightbox.querySelector('img')

document.querySelectorAll('.modal__gallery img').forEach(img => {
    img.addEventListener('click', () => {
        lightImg.src = img.src
        lightbox.classList.add('is-open')
    })
})
lightbox.addEventListener('click', () => lightbox.classList.remove('is-open'))

document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return
    if (lightbox.classList.contains('is-open')) lightbox.classList.remove('is-open')
    else closeModals()
})

/*=============== SWIPER TESTIMONIAL ===============*/
new Swiper('.testimonial__container', {
    spaceBetween: 24,
    loop: true,
    grabCursor: true,
    autoplay: { delay: 4500, disableOnInteraction: false, pauseOnMouseEnter: true },
    pagination: { el: '.swiper-pagination', clickable: true },
    breakpoints: {
        576: { slidesPerView: 2 },
        768: { slidesPerView: 2, spaceBetween: 32 },
    },
})

/*=============== SCROLL SECTIONS ACTIVE LINK ===============*/
// วัดตำแหน่ง section ครั้งเดียว (และตอนเปลี่ยนขนาดจอ) แทนการวัดทุกครั้งที่เลื่อน
const navTargets = Array.from(document.querySelectorAll('section[id]'))
    .map(section => ({ section, link: document.querySelector('.nav__menu a[href="#' + section.id + '"]') }))
    .filter(t => t.link)
let sectionBounds = []
function measureSections(){
    sectionBounds = navTargets.map(({ section, link }) => {
        const top = section.getBoundingClientRect().top + window.scrollY - 58
        return { link, top, bottom: top + section.offsetHeight }
    })
}
function scrollActive(){
    const y = window.scrollY
    sectionBounds.forEach(({ link, top, bottom }) => {
        link.classList.toggle('active-link', y > top && y <= bottom)
    })
}
measureSections()
// วัดใหม่เมื่อความสูงหน้าเปลี่ยน (ฟอนต์/รูปโหลดเสร็จ, หมุนจอ)
if ('ResizeObserver' in window) {
    new ResizeObserver(() => { measureMax(); measureSections(); scrollActive() }).observe(document.body)
} else {
    window.addEventListener('resize', measureSections, { passive: true })
    window.addEventListener('load', () => { measureSections(); scrollActive() })
}

/*=============== LIGHT DARK THEME ===============*/
// ค่าเริ่มต้น = โหมดกลางวัน (กระดาษครีม) · กดปุ่มเพื่อสลับเป็นโหมดกลางคืน
const themeButton = document.getElementById('theme-button')
const themeIcon = document.getElementById('theme-icon')
const darkTheme = 'dark-theme'
const themeMeta = document.querySelector('meta[name="theme-color"]')

function safeGet(k){ try { return localStorage.getItem(k) } catch (e) { return null } }
function safeSet(k, v){ try { localStorage.setItem(k, v) } catch (e) {} }

function applyTheme(dark){
    document.body.classList.toggle(darkTheme, dark)
    // ไอคอนบอกโหมดปัจจุบัน: กลางวัน = ดวงอาทิตย์, กลางคืน = พระจันทร์เสี้ยว
    themeIcon.classList.toggle('bx-sun', !dark)
    themeIcon.classList.toggle('bx-moon', dark)
    if (themeMeta) themeMeta.content = dark ? '#1e281b' : '#fdf6e3'
}
applyTheme(safeGet('mochi-theme') === 'dark')

function toggleTheme(){
    const dark = !document.body.classList.contains(darkTheme)
    applyTheme(dark)
    safeSet('mochi-theme', dark ? 'dark' : 'light')
}
themeButton.addEventListener('click', toggleTheme)

/*=============== TYPING EFFECT ===============*/
const typingEl = document.getElementById('typing')
if (typingEl && !reduceMotion) {
    let words = []
    try { words = JSON.parse(typingEl.dataset.words) } catch (e) {}
    if (words.length) {
        // Intl.Segmenter ช่วยให้สระ/วรรณยุกต์ไทยไม่แตกเป็นชิ้น
        const seg = window.Intl && Intl.Segmenter ? new Intl.Segmenter('th', { granularity: 'grapheme' }) : null
        const split = s => seg ? Array.from(seg.segment(s), x => x.segment) : Array.from(s)
        let w = 0, i = split(words[0]).length, deleting = true
        const tick = () => {
            const chars = split(words[w])
            typingEl.textContent = chars.slice(0, i).join('')
            let delay = deleting ? 40 : 90
            if (!deleting && i === chars.length) { deleting = true; delay = 2000 }
            else if (deleting && i === 0) { deleting = false; w = (w + 1) % words.length; delay = 350 }
            else i += deleting ? -1 : 1
            setTimeout(tick, delay)
        }
        setTimeout(tick, 2600)
    }
}

/*=============== SKILL LEVEL BARS ===============*/
document.querySelectorAll('.skills__level').forEach(lv => {
    const high = lv.textContent.trim().includes('สูง')
    if (high) lv.classList.add('is-high')
    const bar = document.createElement('span')
    bar.className = 'skills__bar'
    bar.innerHTML = '<span></span>'
    bar.dataset.width = high ? '92%' : '70%'
    lv.parentElement.appendChild(bar)
})

/*=============== COUNTERS ===============*/
function runCounter(el){
    const target = +el.dataset.target, suffix = el.dataset.suffix || ''
    if (reduceMotion) { el.textContent = target + suffix; return }
    const start = performance.now(), dur = 1600
    const step = now => {
        const p = Math.min((now - start) / dur, 1)
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix
        if (p < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
}

/*=============== REVEAL ON SCROLL ===============*/
const revealGroups = [
    ['.home__data', ''], ['.home__visual', 'reveal--zoom'],
    ['.section__subtitle, .section__title', ''],
    ['.about__frame', 'reveal--left'], ['.about__box', ''], ['.about__list li', 'reveal--right'],
    ['.skills__content', ''], ['.services__card', ''], ['.work__card', ''],
    ['.testimonial__container', ''], ['.contact__card', 'reveal--left'], ['.contact__form-div, .contact__form .button', 'reveal--right'],
    ['.footer__container', ''],
]

if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return
            const el = entry.target
            el.classList.add('is-visible')
            el.querySelectorAll('.counter').forEach(runCounter)
            el.querySelectorAll('.skills__bar').forEach(b => { b.firstElementChild.style.width = b.dataset.width })
            // ล้าง delay หลังโผล่แล้ว เพื่อให้ hover ตอบสนองทันที
            setTimeout(() => { el.style.transitionDelay = '' }, 1400)
            io.unobserve(el)
        })
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' })

    revealGroups.forEach(([sel, variant]) => {
        const parents = new Map()
        document.querySelectorAll(sel).forEach(el => {
            // หน่วงเวลาไล่ลำดับในกลุ่มเดียวกัน
            const key = el.parentElement
            const n = parents.get(key) || 0
            parents.set(key, n + 1)
            el.classList.add('reveal')
            if (variant) el.classList.add(variant)
            el.style.transitionDelay = (n * 110) + 'ms'
            io.observe(el)
        })
    })
} else {
    document.querySelectorAll('.counter').forEach(runCounter)
}

/*=============== CLICK BURST (ปุ่มมีประกายสีเทียน) ===============*/
const burstSymbols = ['♥', '✿', '★', '✦', '•']
const burstColors = ['#2f9a3a', '#6cbf2a', '#ffc21c', '#f59a9a', '#a9d86b']
function burst(x, y){
    if (reduceMotion) return
    for (let i = 0; i < 12; i++) {
        const s = document.createElement('span')
        s.className = 'burst'
        s.textContent = burstSymbols[i % burstSymbols.length]
        const ang = (Math.PI * 2 * i) / 12 + Math.random() * .4
        const dist = 40 + Math.random() * 50
        s.style.left = x + 'px'
        s.style.top = y + 'px'
        s.style.color = burstColors[i % burstColors.length]
        s.style.setProperty('--dx', Math.cos(ang) * dist + 'px')
        s.style.setProperty('--dy', Math.sin(ang) * dist + 'px')
        s.style.setProperty('--rot', (Math.random() * 360) + 'deg')
        document.body.appendChild(s)
        setTimeout(() => s.remove(), 950)
    }
}
document.querySelectorAll('.button, .home__social-link, .contact__button').forEach(b => {
    b.addEventListener('click', e => burst(e.clientX, e.clientY))
})

/*=============== TOAST ===============*/
const toast = document.getElementById('toast')
let toastTimer
function showToast(msg){
    toast.textContent = msg
    toast.classList.add('is-show')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => toast.classList.remove('is-show'), 3200)
}

/*=============== CONTACT FORM → เปิดอีเมล ===============*/
const form = document.getElementById('contact-form')
if (form) {
    form.addEventListener('submit', e => {
        e.preventDefault()
        const f = form.elements
        const name = f.namedItem('name').value.trim(),
              email = f.namedItem('email').value.trim(),
              project = f.namedItem('project').value.trim()
        const subject = encodeURIComponent('ติดต่อเรื่องโครงการ จากคุณ ' + name)
        const body = encodeURIComponent(project + '\n\n— ' + name + ' (' + email + ')')
        window.location.href = `mailto:plengpailin@gmail.com?subject=${subject}&body=${body}`
        showToast('✨ กำลังเปิดแอปอีเมลเพื่อส่งข้อความ ขอบคุณมากค่ะ!')
        form.reset()
    })
}

/*=============== FOOTER YEAR ===============*/
const yearEl = document.getElementById('year')
if (yearEl) yearEl.textContent = new Date().getFullYear()

