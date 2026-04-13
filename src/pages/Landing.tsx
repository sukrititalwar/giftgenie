import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Sparkles, Brain, Heart, BarChart3, Gift, ArrowRight, Star, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.15, duration: 0.6, ease: "easeOut" },
  }),
};

const Landing = () => {
  const navigate = useNavigate();

  const features = [
    { icon: Brain, title: "Cognitive Profiling", desc: "We analyze personality traits, values, and emotional patterns to understand who they really are." },
    { icon: BarChart3, title: "Resonance Score", desc: "Every recommendation comes with a 0–100 score measuring how deeply the gift will connect." },
    { icon: Heart, title: "Harsh Truth Engine", desc: "We'll tell you if your gift idea might miss the mark — before it's too late." },
  ];

  const steps = [
    { num: "01", title: "Tell us about them", desc: "Share what you know — through text, voice, or photos." },
    { num: "02", title: "We build their profile", desc: "Our AI maps their personality, values, and emotional landscape." },
    { num: "03", title: "Get resonant gifts", desc: "Receive scored, explained gift categories that truly fit." },
  ];

  const testimonials = [
    { name: "Sarah M.", text: "I've never felt so confident about a gift. The resonance score was 94 and my sister literally cried.", stars: 5 },
    { name: "James K.", text: "The harsh truth warning saved me from a terrible mistake. This app gets people.", stars: 5 },
    { name: "Priya D.", text: "It's like having a therapist help you pick gifts. Eerily accurate.", stars: 5 },
  ];

  return (
    <div className="gradient-bg min-h-screen">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 glass-strong">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gift className="h-6 w-6 text-primary" />
            <span className="font-display text-xl font-bold text-foreground">Gift Genie</span>
          </div>
          <Button
            onClick={() => navigate("/occasion")}
            className="rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90 px-6"
          >
            Get Started
          </Button>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto text-center max-w-3xl">
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-6">
              <Sparkles className="h-3.5 w-3.5" /> Cognitive Gifting Intelligence
            </span>
          </motion.div>
          <motion.h1
            className="font-display text-4xl sm:text-5xl md:text-6xl font-bold leading-tight text-foreground mb-6"
            variants={fadeUp} initial="hidden" animate="visible" custom={1}
          >
            We don't suggest gifts.{" "}
            <span className="text-gradient">We predict resonance.</span>
          </motion.h1>
          <motion.p
            className="text-lg text-muted-foreground max-w-xl mx-auto mb-10"
            variants={fadeUp} initial="hidden" animate="visible" custom={2}
          >
            Stop guessing. Our AI builds a cognitive profile of your person and finds the gift category that will truly move them.
          </motion.p>
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={3} className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              onClick={() => navigate("/occasion")}
              className="rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-6 text-lg gap-2 glow"
            >
              Start Solo Profile <ArrowRight className="h-5 w-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/collab-hub")}
              className="rounded-2xl bg-white/5 border-primary/20 text-foreground hover:bg-white/10 px-8 py-6 text-lg gap-2"
            >
              Group Profiling Link <Users className="h-5 w-5" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Problem */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-2xl text-center">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
            <h2 className="font-display text-3xl font-bold mb-4 text-foreground">Gifting anxiety is real.</h2>
            <p className="text-muted-foreground text-lg leading-relaxed">
              You've spent hours scrolling through generic "gift guides." You've bought something safe and watched their polite smile. You know there's a better way — you just can't see it yet.
            </p>
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-5xl">
          <h2 className="font-display text-3xl font-bold text-center mb-14 text-foreground">How it works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <motion.div
                key={step.num}
                className="glass rounded-3xl p-8 text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
              >
                <span className="text-5xl font-display font-bold text-primary/30">{step.num}</span>
                <h3 className="font-display text-xl font-semibold mt-3 mb-2 text-foreground">{step.title}</h3>
                <p className="text-muted-foreground text-sm">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-5xl">
          <h2 className="font-display text-3xl font-bold text-center mb-14 text-foreground">What makes us different</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                className="glass rounded-3xl p-8"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
              >
                <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                  <f.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-display text-lg font-semibold mb-2 text-foreground">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-5xl">
          <h2 className="font-display text-3xl font-bold text-center mb-14 text-foreground">What people say</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                className="glass rounded-3xl p-8"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
              >
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.stars }).map((_, si) => (
                    <Star key={si} className="h-4 w-4 fill-primary text-primary" />
                  ))}
                </div>
                <p className="text-muted-foreground text-sm italic mb-4">"{t.text}"</p>
                <p className="font-medium text-sm text-foreground">{t.name}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-2xl text-center">
          <motion.div
            className="glass rounded-3xl p-12"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display text-3xl font-bold mb-4 text-foreground">Ready to find the gift that resonates?</h2>
            <p className="text-muted-foreground mb-8">It takes less than 3 minutes.</p>
            <Button
              size="lg"
              onClick={() => navigate("/occasion")}
              className="rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-6 text-lg gap-2"
            >
              Start Now <ArrowRight className="h-5 w-5" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border">
        <div className="container mx-auto flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Gift className="h-4 w-4" /> Gift Genie
          </div>
          <p>Cognitive Gifting Intelligence</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
