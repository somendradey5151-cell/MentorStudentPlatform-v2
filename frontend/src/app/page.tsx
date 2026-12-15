import Link from "next/link";

const features = [
  {
    number: "01",
    title: "Find a Mentor",
    description:
      "Explore mentor profiles and connect with people who can guide you in your learning journey.",
  },
  {
    number: "02",
    title: "Book Sessions",
    description:
      "Schedule mentoring sessions according to your availability and learning requirements.",
  },
  {
    number: "03",
    title: "Collaborate",
    description:
      "Work together on coding problems, discuss ideas and improve your technical skills.",
  },
  {
    number: "04",
    title: "Track Progress",
    description:
      "Stay connected with your mentor and keep moving towards your learning goals.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-black">

      {/* NAVBAR */}

      <nav className="flex items-center justify-between border-b border-black/10 px-6 py-5 md:px-16">

        <Link href="/" className="text-2xl font-bold">
          Mentor<span className="text-blue-600">Connect</span>
        </Link>

        <div className="hidden items-center gap-8 text-sm md:flex">
          <Link href="/" className="hover:text-blue-600">
            Home
          </Link>

          <Link href="#features" className="hover:text-blue-600">
            Features
          </Link>

          <Link href="#how-it-works" className="hover:text-blue-600">
            How It Works
          </Link>
        </div>

        <div className="flex items-center gap-5">

          <Link href="/login" className="text-sm font-medium hover:text-blue-600">
            Login
          </Link>

          <Link
            href="/register"
            className="bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700"
          >
            Get Started
          </Link>

        </div>

      </nav>


      {/* HERO SECTION */}

      <section className="px-6 py-24 md:px-16 md:py-32">

        <div className="mx-auto max-w-6xl">

          <div className="max-w-3xl">

            <p className="mb-6 text-sm font-semibold uppercase tracking-widest text-blue-600">
              Mentor Student Platform
            </p>

            <h1 className="text-5xl font-bold leading-tight md:text-7xl">
              Learn from others.
              <br />
              Grow with guidance.
            </h1>

            <p className="mt-7 max-w-2xl text-lg leading-8 text-black/60">
              Connect with experienced mentors, get help with your
              doubts, schedule learning sessions and collaborate
              on coding projects.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">

              <Link
                href="/register"
                className="bg-blue-600 px-7 py-4 font-semibold text-white hover:bg-blue-700"
              >
                Find a Mentor →
              </Link>

              <Link
                href="/register?role=mentor"
                className="border border-black px-7 py-4 font-semibold hover:bg-black hover:text-white"
              >
                Become a Mentor
              </Link>

            </div>

          </div>

        </div>

      </section>


      {/* INTRODUCTION */}

      <section className="border-y border-black/10 bg-black/[0.02] px-6 py-20 md:px-16">

        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2">

          <div>

            <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-blue-600">
              About the Platform
            </p>

            <h2 className="text-3xl font-bold leading-tight md:text-4xl">
              Learning becomes easier when you have the right guidance.
            </h2>

          </div>

          <div>

            <p className="leading-8 text-black/60">
              MentorConnect is a platform designed to bring students
              and mentors together. Students can discover mentors,
              request sessions and receive guidance. Mentors can
              share their knowledge and help students develop
              practical skills.
            </p>

          </div>

        </div>

      </section>


      {/* FEATURES */}

      <section id="features" className="px-6 py-24 md:px-16">

        <div className="mx-auto max-w-6xl">

          <div className="mb-14">

            <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-blue-600">
              Features
            </p>

            <h2 className="text-4xl font-bold">
              What you can do
            </h2>

            <p className="mt-4 text-black/60">
              Everything you need for a better mentoring experience.
            </p>

          </div>


          <div className="grid border-l border-t border-black/10 sm:grid-cols-2 lg:grid-cols-4">

            {features.map((feature) => (

              <div
                key={feature.number}
                className="border-b border-r border-black/10 p-7"
              >

                <p className="mb-8 text-2xl font-bold text-blue-600">
                  {feature.number}
                </p>

                <h3 className="mb-4 text-xl font-bold">
                  {feature.title}
                </h3>

                <p className="text-sm leading-7 text-black/60">
                  {feature.description}
                </p>

              </div>

            ))}

          </div>

        </div>

      </section>


      {/* HOW IT WORKS */}

      <section
        id="how-it-works"
        className="bg-black/[0.02] px-6 py-24 md:px-16"
      >

        <div className="mx-auto max-w-6xl">

          <div className="mb-14">

            <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-blue-600">
              Getting Started
            </p>

            <h2 className="text-4xl font-bold">
              How it works
            </h2>

          </div>


          <div className="grid gap-10 md:grid-cols-4">

            {[
              ["01", "Register", "Create an account as a student or mentor."],
              ["02", "Explore", "Find mentors based on your interests."],
              ["03", "Connect", "Request and schedule mentoring sessions."],
              ["04", "Learn", "Collaborate and improve your skills."],
            ].map(([number, title, description]) => (

              <div key={number}>

                <p className="mb-5 text-3xl font-bold text-blue-600">
                  {number}
                </p>

                <h3 className="mb-3 text-xl font-bold">
                  {title}
                </h3>

                <p className="text-sm leading-7 text-black/60">
                  {description}
                </p>

              </div>

            ))}

          </div>

        </div>

      </section>


      {/* CALL TO ACTION */}

      <section className="px-6 py-24 text-center md:px-16">

        <div className="mx-auto max-w-3xl">

          <h2 className="text-4xl font-bold md:text-5xl">
            Ready to start learning?
          </h2>

          <p className="mt-6 leading-8 text-black/60">
            Find the right mentor, get guidance and take
            the next step in your learning journey.
          </p>

          <Link
            href="/register"
            className="mt-8 inline-block bg-blue-600 px-8 py-4 font-semibold text-white hover:bg-blue-700"
          >
            Get Started →
          </Link>

        </div>

      </section>


      {/* FOOTER */}

      <footer className="border-t border-black/10 px-6 py-8 md:px-16">

        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 sm:flex-row">

          <p className="font-bold">
            Mentor<span className="text-blue-600">Connect</span>
          </p>

          <p className="text-sm text-black/50">
            A platform for students and mentors.
          </p>

          <p className="text-sm text-black/50">
            © 2026 MentorConnect
          </p>

        </div>

      </footer>

    </main>
  );
}