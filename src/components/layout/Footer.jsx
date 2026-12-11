'use client';

import Link from 'next/link';
import { useLocale } from '../../contexts/LocaleContext';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const { t } = useLocale();
  const footerSections = t('appFooter.sections');

  const socialLinks = [
    { 
      name: "Twitter", 
      href: "https://twitter.com/chironai", 
      icon: "𝕏",
      color: "hover:text-gray-900"
    },
    { 
      name: "LinkedIn", 
      href: "https://linkedin.com/company/chiron-ai", 
      icon: "💼",
      color: "hover:text-blue-600"
    },
    { 
      name: "GitHub", 
      href: "https://github.com/chiron-ai", 
      icon: "🔗",
      color: "hover:text-gray-900"
    },
    { 
      name: "YouTube", 
      href: "https://youtube.com/@chironai", 
      icon: "📺",
      color: "hover:text-red-600"
    }
  ];

  return (
    <footer className="bg-gray-900 text-white mt-auto">
      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
          {/* Company Info */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-chiron-primary to-purple-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">C</span>
              </div>
              <div>
                <span className="text-xl font-bold bg-gradient-to-r from-chiron-primary to-purple-400 bg-clip-text text-transparent">
                  Chiron AI
                </span>
                <div className="text-xs text-gray-400 -mt-1">{t('appFooter.tagline')}</div>
              </div>
            </Link>
            
            <p className="text-gray-300 mb-6 leading-relaxed max-w-sm">
              {t('appFooter.description')}
            </p>
            
            <div className="flex space-x-4">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center transition-all duration-200 hover:scale-110 ${social.color} hover:bg-gray-700`}
                  title={social.name}
                >
                  <span className="text-xl">{social.icon}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Footer Links */}
          {footerSections.map((section) => (
            <div key={section.title} className="lg:col-span-1">
              <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wide">
                {section.title}
              </h3>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-gray-400 hover:text-white transition-colors duration-200 text-sm"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter Signup */}
        <div className="mt-12 pt-8 border-t border-gray-800">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="text-center lg:text-left">
              <h3 className="text-lg font-semibold text-white mb-2">
                {t('appFooter.newsletter.title')}
              </h3>
              <p className="text-gray-400 text-sm">
                {t('appFooter.newsletter.subtitle')}
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              <input
                type="email"
                placeholder={t('appFooter.newsletter.placeholder')}
                className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-chiron-primary focus:border-transparent transition-all duration-200 flex-1 lg:w-64"
              />
              <button className="chiron-btn-primary whitespace-nowrap">
                {t('appFooter.newsletter.cta')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800 bg-gray-950">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-400">
            <div className="flex flex-col md:flex-row items-center gap-4">
              <p>{t('appFooter.copyright').replace('{year}', currentYear)}</p>
              <div className="flex items-center space-x-4">
                <Link href="/privacy" className="hover:text-white transition-colors">
                  {t('appFooter.links.privacy')}
                </Link>
                <span className="text-gray-600">•</span>
                <Link href="/terms" className="hover:text-white transition-colors">
                  {t('appFooter.links.terms')}
                </Link>
                <span className="text-gray-600">•</span>
                <Link href="/cookies" className="hover:text-white transition-colors">
                  {t('appFooter.links.cookies')}
                </Link>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs">{t('appFooter.systemStatus')}</span>
              </div>
              <Link 
                href="/status" 
                className="text-xs hover:text-white transition-colors"
              >
                {t('appFooter.statusLink')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;