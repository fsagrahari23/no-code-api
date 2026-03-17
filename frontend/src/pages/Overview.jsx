import { Link } from "react-router-dom";

export default function Overview() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Header */}
      <header className="border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-8 py-6 flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-emerald-400">
            NoCodeAPI
          </Link>
          <nav className="flex gap-6">
            <Link to="/overview" className="text-emerald-400">
              Overview
            </Link>
            <Link to="/docs" className="text-slate-300 hover:text-white">
              Documentation
            </Link>
            <Link to="/dashboard" className="text-slate-300 hover:text-white">
              Dashboard
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-8 py-20">
        <div className="text-center mb-20">
          <h1 className="text-5xl font-bold mb-6">
            Build APIs Without Writing Code
          </h1>
          <p className="text-xl text-slate-300 mb-8">
            Visual API builder with drag-and-drop interface, MongoDB
            integration, and instant deployment
          </p>
          <div className="flex justify-center gap-4">
            <Link
              to="/signup"
              className="px-8 py-3 rounded bg-emerald-600 hover:bg-emerald-700 font-semibold transition"
            >
              Start Building Now
            </Link>
            <Link
              to="/docs"
              className="px-8 py-3 rounded border border-emerald-600 text-emerald-400 hover:bg-emerald-950 transition"
            >
              Read Documentation
            </Link>
          </div>
        </div>

        {/* What is NoCodeAPI */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold mb-8">What is NoCodeAPI?</h2>
          <p className="text-slate-300 text-lg leading-relaxed mb-6">
            NoCodeAPI is a visual API builder platform that allows developers
            and non-technical users to create production-ready APIs without
            writing a single line of code. Using our intuitive drag-and-drop
            interface, you can design complex API flows, connect databases, and
            deploy live endpoints in minutes.
          </p>
          <p className="text-slate-300 text-lg leading-relaxed">
            Whether you need a simple CRUD API, complex data processing
            workflows, or real-time integrations, NoCodeAPI provides all the
            tools you need to build, test, and monitor your APIs with
            enterprise-grade features.
          </p>
        </div>

        {/* Key Features */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold mb-12">Key Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: "🎨",
                title: "Visual Builder",
                desc: "Drag-and-drop interface to design your APIs. No code required.",
              },
              {
                icon: "⚡",
                title: "Instant Deployment",
                desc: "Deploy your APIs with a single click. Get live endpoints immediately.",
              },
              {
                icon: "🗄️",
                title: "MongoDB Ready",
                desc: "Built-in MongoDB integration for data storage and queries.",
              },
              {
                icon: "📊",
                title: "Real-time Monitoring",
                desc: "Track all API calls with detailed logs and analytics.",
              },
              {
                icon: "🔐",
                title: "API Key Management",
                desc: "Secure your APIs with built-in API key generation and management.",
              },
              {
                icon: "📚",
                title: "Auto Documentation",
                desc: "Automatically generated API documentation for your endpoints.",
              },
              {
                icon: "↩️",
                title: "Undo/Redo",
                desc: "Never lose your work. Full history with undo/redo functionality.",
              },
              {
                icon: "🔍",
                title: "Node Search",
                desc: "Quick search to find and add nodes to your flows.",
              },
              {
                icon: "💾",
                title: "Auto Save",
                desc: "Snapshots are automatically saved. Resume where you left off.",
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="p-6 rounded-lg border border-slate-800 bg-slate-900 hover:border-emerald-600 transition"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-lg font-semibold mb-3">{feature.title}</h3>
                <p className="text-slate-400">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* How It Works */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold mb-12">How It Works</h2>
          <div className="space-y-6">
            <div className="flex gap-6 items-start">
              <div className="shrink-0">
                <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-lg">
                  1
                </div>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Design Your Flow</h3>
                <p className="text-slate-300">
                  Use the visual builder to design your API. Drag nodes from the
                  palette, configure them, and connect them together to create
                  your logic flow.
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="shrink-0">
                <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-lg">
                  2
                </div>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Configure Nodes</h3>
                <p className="text-slate-300">
                  Each node has configurable parameters. Set MongoDB operations,
                  define conditions, handle errors, and map request/response
                  data.
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="shrink-0">
                <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-lg">
                  3
                </div>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">
                  Test in Playground
                </h3>
                <p className="text-slate-300">
                  Use the built-in API Playground to test your endpoints. Send
                  requests, view responses, and debug issues in real-time.
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="shrink-0">
                <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-lg">
                  4
                </div>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Deploy Live</h3>
                <p className="text-slate-300">
                  When ready, click Deploy to publish your API. Get a live
                  endpoint URL instantly. Your API is now available to use.
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="shrink-0">
                <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-lg">
                  5
                </div>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">
                  Monitor & Iterate
                </h3>
                <p className="text-slate-300">
                  Track all API calls with detailed logs. Monitor performance,
                  debug issues, and iterate on your flows as needed.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Node Types Overview */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold mb-12">Available Node Types</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-slate-700 rounded-lg p-6 bg-slate-900">
              <h3 className="text-lg font-semibold text-emerald-400 mb-3">
                HTTP Node
              </h3>
              <p className="text-slate-300 mb-4">
                Handle incoming HTTP requests with different methods (GET, POST,
                PUT, DELETE)
              </p>
              <div className="bg-slate-800 p-3 rounded text-sm font-mono text-cyan-400">
                {"{method, path, headers, body}"}
              </div>
            </div>

            <div className="border border-slate-700 rounded-lg p-6 bg-slate-900">
              <h3 className="text-lg font-semibold text-emerald-400 mb-3">
                MongoDB Node
              </h3>
              <p className="text-slate-300 mb-4">
                Query and manipulate data in MongoDB collections
              </p>
              <div className="bg-slate-800 p-3 rounded text-sm font-mono text-cyan-400">
                Find | Insert | Update | Delete
              </div>
            </div>

            <div className="border border-slate-700 rounded-lg p-6 bg-slate-900">
              <h3 className="text-lg font-semibold text-emerald-400 mb-3">
                Condition Node
              </h3>
              <p className="text-slate-300 mb-4">
                Branch your flow based on conditional logic
              </p>
              <div className="bg-slate-800 p-3 rounded text-sm font-mono text-cyan-400">
                if / then / else
              </div>
            </div>

            <div className="border border-slate-700 rounded-lg p-6 bg-slate-900">
              <h3 className="text-lg font-semibold text-emerald-400 mb-3">
                Try/Catch Node
              </h3>
              <p className="text-slate-300 mb-4">
                Handle errors gracefully and recover from failures
              </p>
              <div className="bg-slate-800 p-3 rounded text-sm font-mono text-cyan-400">
                try → catch
              </div>
            </div>

            <div className="border border-slate-700 rounded-lg p-6 bg-slate-900">
              <h3 className="text-lg font-semibold text-emerald-400 mb-3">
                Response Node
              </h3>
              <p className="text-slate-300 mb-4">
                Send HTTP response with status code and data
              </p>
              <div className="bg-slate-800 p-3 rounded text-sm font-mono text-cyan-400">
                {"{status, headers, body}"}
              </div>
            </div>

            <div className="border border-slate-700 rounded-lg p-6 bg-slate-900">
              <h3 className="text-lg font-semibold text-emerald-400 mb-3">
                Transform Node
              </h3>
              <p className="text-slate-300 mb-4">
                Transform and map data between nodes
              </p>
              <div className="bg-slate-800 p-3 rounded text-sm font-mono text-cyan-400">
                Data mapping & transformation
              </div>
            </div>
          </div>
        </div>

        {/* Use Cases */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold mb-12">Popular Use Cases</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                title: "REST API Backend",
                desc: "Build complete REST APIs for your applications without backend developers.",
              },
              {
                title: "Microservices",
                desc: "Create microservices for specific business logic and data operations.",
              },
              {
                title: "Webhooks",
                desc: "Receive and process webhooks from third-party services.",
              },
              {
                title: "Data Processing",
                desc: "Build complex data processing workflows with conditional logic.",
              },
              {
                title: "Integration API",
                desc: "Integrate multiple services and databases in a single endpoint.",
              },
              {
                title: "Internal Tools",
                desc: "Quickly prototype internal tools and admin panels without coding.",
              },
            ].map((useCase, i) => (
              <div
                key={i}
                className="p-6 rounded-lg border border-slate-700 bg-slate-900"
              >
                <h3 className="text-lg font-semibold mb-2">{useCase.title}</h3>
                <p className="text-slate-300">{useCase.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Getting Started CTA */}
        <div className="bg-linear-to-r from-emerald-900 to-cyan-900 rounded-lg p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Build Your First API?
          </h2>
          <p className="text-slate-200 mb-8 text-lg">
            Get started in minutes with our comprehensive documentation and
            visual builder.
          </p>
          <div className="flex justify-center gap-4">
            <Link
              to="/signup"
              className="px-8 py-3 rounded bg-white text-emerald-900 hover:bg-slate-100 font-semibold transition"
            >
              Create Free Account
            </Link>
            <Link
              to="/docs"
              className="px-8 py-3 rounded border border-white text-white hover:bg-white hover:text-emerald-900 transition"
            >
              View Documentation
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-20 py-12">
        <div className="max-w-7xl mx-auto px-8 text-center text-slate-400">
          <p>© 2024 NoCodeAPI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
