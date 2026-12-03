import { messages } from "@/data/site";
import { createWhatsAppUrl } from "@/lib/whatsapp";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { WhatsAppIcon } from "@/components/common/WhatsAppIcon";
import { Reveal } from "@/components/ui/Reveal";
import "./FinalCTA.css";

export function FinalCTA() {
  return (
    <section id="contato" className="final-cta" aria-labelledby="final-cta-title">
      <div className="wrap">
        <Reveal variant="scale-blur" duration={1.2} className="final-cta__shell">
          <div className="final-cta__media" aria-hidden="true">
            <img src="/images/hero-bg.jpg" alt="" width={1600} height={900} loading="lazy" decoding="async" />
          </div>
          <div className="final-cta__card">
            <h2 id="final-cta-title" className="font-display section-heading">
              Vamos <span className="title-accent">conversar</span> sobre o seu evento?
            </h2>
            <AnimatedButton
              href={createWhatsAppUrl(messages.proposta)}
              external
              variant="whatsapp"
              aria-label="Solicitar proposta pelo WhatsApp"
              icon={<WhatsAppIcon className="btn-animated__whatsapp" />}
            >
              Solicitar proposta
            </AnimatedButton>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
