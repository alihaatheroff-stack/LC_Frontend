import { V1SystemPublicHeader } from "./V1SystemPublicHeader";
import { Mail, MessageCircle, Phone } from "lucide-react";

export default function V1Contact() {
  return (
    <div className="min-h-screen bg-background">
      <V1SystemPublicHeader />
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <h1 className="text-3xl md:text-4xl font-bold underline underline-offset-4 mb-8">CONTACT</h1>
        <div className="space-y-4">
          <div className="p-4 border rounded-md bg-card flex items-center gap-3">
            <Mail className="w-5 h-5 text-primary" />
            <div>
              <div className="font-semibold">Email</div>
              <a href="mailto:hello@lifecoordination.com" className="text-sm text-muted-foreground hover:text-primary">hello@lifecoordination.com</a>
            </div>
          </div>
          <div className="p-4 border rounded-md bg-card flex items-center gap-3">
            <MessageCircle className="w-5 h-5 text-primary" />
            <div>
              <div className="font-semibold">Message us</div>
              <p className="text-sm text-muted-foreground">Use the messenger from the header once signed in.</p>
            </div>
          </div>
          <form className="p-4 border rounded-md bg-card space-y-3">
            <div>
              <label className="text-sm font-medium">Your name</label>
              <input className="w-full mt-1 px-3 py-2 border rounded-md bg-background" placeholder="Name" />
            </div>
            <div>
              <label className="text-sm font-medium">Your email</label>
              <input type="email" className="w-full mt-1 px-3 py-2 border rounded-md bg-background" placeholder="you@example.com" />
            </div>
            <div>
              <label className="text-sm font-medium">Message</label>
              <textarea rows={4} className="w-full mt-1 px-3 py-2 border rounded-md bg-background" placeholder="How can we help?" />
            </div>
            <button type="button" className="px-4 py-2 rounded-md bg-primary text-primary-foreground font-medium hover:bg-primary/90">Send</button>
          </form>
        </div>
      </main>
    </div>
  );
}
