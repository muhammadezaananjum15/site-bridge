import { useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Editorial scroll choreography shared by the active product pages. */
export default function useSectionMotion(rootRef) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const ctx = gsap.context(() => {
      root.querySelectorAll('section').forEach((section, index) => {
        if (index === 0 || section.classList.contains('portfolio-stage-band')) return;
        const heading = section.querySelector('h2');
        const copy = section.querySelector('p');
        const cards = Array.from(section.querySelectorAll('article')).slice(0, 6);
        const controls = Array.from(section.querySelectorAll('button, input, select, textarea')).slice(0, 5);
        const timeline = gsap.timeline({
          scrollTrigger: { trigger: section, start: 'top 80%', once: true },
          defaults: { ease: 'power3.out' }
        });
        if (heading) timeline.from(heading, { y: 48, opacity: 0, duration: .7 });
        if (copy) timeline.from(copy, { y: 22, opacity: 0, duration: .48 }, '-=.42');
        if (cards.length) timeline.from(cards, { y: 32, opacity: 0, rotateX: 4, duration: .62, stagger: .075, transformPerspective: 900 }, '-=.28');
        if (controls.length) timeline.from(controls, { y: 14, opacity: 0, duration: .38, stagger: .04 }, cards.length ? '-=.36' : '-=.16');
      });
    }, root);
    return () => ctx.revert();
  }, [rootRef]);
}
