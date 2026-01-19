import React from 'react';
import { Link } from 'react-router-dom';
import { FaProjectDiagram, FaTasks, FaUsers, FaArrowRight } from 'react-icons/fa';

export default function Home() {
  return (
    <div className="relative isolate overflow-hidden">
      {/* Background Decor */}
      <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
        <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#0ea5e9] to-[#2563eb] opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"></div>
      </div>

      <div className="mx-auto max-w-7xl px-6 pb-24 pt-10 sm:pb-32 lg:flex lg:px-8 lg:py-40">
        <div className="mx-auto max-w-2xl flex-shrink-0 lg:mx-0 lg:max-w-xl lg:pt-8 animate-fade-in">
          <div className="mt-24 sm:mt-32 lg:mt-16">
            <span className="rounded-full bg-primary-600/10 px-3 py-1 text-sm font-semibold leading-6 text-primary-600 ring-1 ring-inset ring-primary-600/20">
              New Features Released
            </span>
          </div>
          <h1 className="mt-10 text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
            Streamline Your <span className="text-primary-600">Final Year Project</span> Management
          </h1>
          <p className="mt-6 text-lg leading-8 text-gray-600">
            A comprehensive platform for students, supervisors, and administrators to collaborate, track progress, and manage everything from proposal to final submission.
          </p>
          <div className="mt-10 flex items-center gap-x-6">
            <Link
              to="/login"
              className="btn-premium flex items-center gap-2"
            >
              Get Started <FaArrowRight className="text-sm" />
            </Link>
            <Link to="/register" className="text-sm font-semibold leading-6 text-gray-900 hover:text-primary-600 transition-colors">
              Create an account <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <div className="mx-auto mt-16 flex max-w-2xl sm:mt-24 lg:ml-10 lg:mr-0 lg:mt-0 lg:max-w-none lg:flex-none xl:ml-32 animate-slide-up">
          <div className="max-w-3xl flex-none sm:max-w-5xl lg:max-w-none">
            <div className="glass rounded-2xl p-4 shadow-2xl ring-1 ring-white/10 lg:-m-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-8">
                {[
                  { icon: FaProjectDiagram, title: 'Project Tracking', desc: 'Monitor milestones and deliverables with ease.' },
                  { icon: FaTasks, title: 'Task Management', desc: 'Assign and manage tasks within your team.' },
                  { icon: FaUsers, title: 'Collaboration', desc: 'Unified communication between students and supervisors.' },
                  { icon: FaArrowRight, title: 'And More...', desc: 'Submission tracking, evaluation tools, and reporting.' }
                ].map((feature, i) => (
                  <div key={i} className="flex flex-col gap-2 p-6 rounded-xl hover:bg-white/50 transition-colors animate-fade-in animate-delay-100">
                    <feature.icon className="h-8 w-8 text-primary-600" />
                    <h3 className="text-lg font-bold text-gray-900">{feature.title}</h3>
                    <p className="text-sm text-gray-600">{feature.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}