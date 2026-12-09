import Link from 'next/link';
import Image from 'next/image';
import { FaStar, FaTruckFast, FaShieldHalved, FaArrowRight, FaWhatsapp } from 'react-icons/fa6';
import './ModernHero.css';

export default function ModernHero() {
  return (
    <section className="xmas-hero" aria-label="Sindureghari Furniture Christmas">
      <Image
        src="/images/christmas-hero.jpg"
        alt="Cozy Christmas living room with green velvet sofa, decorated tree and fireplace"
        fill
        priority
        sizes="100vw"
        className="xmas-hero__bg"
      />
      <div className="xmas-hero__shade" />

      <div className="xmas-hero__inner">
        <div className="xmas-hero__text">
          <span className="xmas-hero__kicker">Merry Christmas &amp; Happy New Year</span>

          <h1>
            Make Your Home <em>Merry &amp; Bright</em>
          </h1>

          <p>
            Handcrafted solid teak &amp; sisau furniture, delivered across Nepal.
          </p>

          <span className="xmas-hero__badge">
            Flat 5% OFF · Use code <strong>XMAS5</strong>
          </span>

          <div className="xmas-hero__actions">
            <Link href="/products" className="xmas-btn xmas-btn--red">
              Shop Collection <FaArrowRight />
            </Link>
            <a
              href="https://wa.me/9779845427041?text=Hi%20Sindureghari%20Furniture,%20I%20would%20like%20to%20inquire%20about%20the%20Christmas%20offer."
              target="_blank"
              rel="noopener noreferrer"
              className="xmas-btn xmas-btn--outline"
            >
              <FaWhatsapp /> Talk to Us
            </a>
          </div>

          <ul className="xmas-hero__trust">
            <li><FaTruckFast /> Free Delivery</li>
            <li><FaShieldHalved /> 10-Year Warranty</li>
            <li><FaStar /> 4.9 Rated</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
