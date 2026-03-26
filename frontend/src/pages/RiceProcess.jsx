import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Link } from 'react-router-dom';

const steps = [
  {
    icon: '🌱', number: '01', title: 'Paddy Cultivation',
    desc: 'The journey begins in the lush paddy fields of Tamil Nadu. Farmers carefully plant paddy seeds in well-irrigated fields. The crop takes about 3–6 months to mature depending on the variety. Traditional and organic farming methods are used to ensure the highest grain quality.',
    details: ['Varieties: Sona Masoori, Ponni, Basmati, IR-64', 'Season: Kharif (June–Nov) & Rabi (Nov–Apr)', 'Water requirement: 1,200–2,000 liters per kg of rice']
  },
  {
    icon: '🌾', number: '02', title: 'Harvesting',
    desc: 'When the paddy reaches full maturity (grains turn golden), it is harvested using combine harvesters or traditional sickles. The harvested paddy is then bundled and threshed to separate the grains from the straw.',
    details: ['Moisture content at harvest: 20–25%', 'Traditional threshing using bullocks is still practiced', 'Machine harvesting reduces grain loss by 30%']
  },
  {
    icon: '🌬️', number: '03', title: 'Drying',
    desc: 'Freshly harvested paddy contains too much moisture for milling. The grains are sun-dried on large concrete yards for 2–4 days or passed through mechanical dryers to reduce moisture to the optimal 12–14% level.',
    details: ['Target moisture: 12–14% for safe storage', 'Over-drying causes grain breakage', 'Mechanical dryers used during monsoon season']
  },
  {
    icon: '🏭', number: '04', title: 'Cleaning & Destoning',
    desc: 'The dried paddy passes through a series of sieves, blowers, and destoning machines to remove dust, chaff, straw, stones, and other foreign materials. This ensures only pure paddy grains proceed to milling.',
    details: ['Multi-stage sieve cleaning process', 'Gravity-based destoning machines', 'Aspiration channels remove light impurities']
  },
  {
    icon: '⚙️', number: '05', title: 'Hulling (Dehusking)',
    desc: 'The cleaned paddy is passed through rubber rollers that remove the outer husk (hull) without breaking the grain. This produces brown rice. The removed husk is used as biofuel or for animal feed.',
    details: ['Rubber roll hullers for minimal breakage', 'Husk used as fuel in biomass boilers', 'Brown rice retains bran and germ layers']
  },
  {
    icon: '✨', number: '06', title: 'Whitening & Polishing',
    desc: 'Brown rice is passed through whitening machines that remove the bran layers to produce white rice. The rice is then polished using abrasive rolls to give it a bright, shiny appearance. The bran extracted is rich in oil and is used for rice bran oil production.',
    details: ['Multi-pass whitening for uniform whiteness', 'Bran is pressed into high-value rice bran oil', 'Water mist polishing for premium shine']
  },
  {
    icon: '🔍', number: '07', title: 'Grading & Sorting',
    desc: 'The milled rice is graded by size and quality using vibrating sieves and indented cylinders. Optical sorters using high-resolution cameras and air jets remove discolored, chalky, or broken grains to ensure uniform quality.',
    details: ['Optical sorters remove black/discolored grains', 'Length grading separates broken rice', 'Color sorting accuracy: 99.9%']
  },
  {
    icon: '🧪', number: '08', title: 'Quality Testing',
    desc: 'Every batch undergoes rigorous quality checks including moisture analysis, grain length measurement, whiteness meter testing, and taste evaluation. Our quality lab ensures every bag meets FSSAI standards.',
    details: ['FSSAI certified testing lab', 'Parameters: moisture, whiteness, grain breakage, aroma', 'Minimum 5 quality checkpoints per batch']
  },
  {
    icon: '📦', number: '09', title: 'Packaging',
    desc: 'The quality-approved rice is packed into food-grade bags (5kg, 10kg, 26kg) using automated weighing and sealing machines. Each bag is clearly labeled with the variety, weight, batch number, manufacturing date, and FSSAI license.',
    details: ['Food-grade LDPE inner bags', 'Woven PP outer bags for 26kg packs', 'Printed with batch, MFG date, FSSAI, GST info']
  },
  {
    icon: '🚚', number: '10', title: 'Delivery to You',
    desc: 'Packed bags are dispatched from our warehouse directly to your doorstep within 3–5 business days. You can track your order in real-time on our app. GST invoice is automatically generated for every purchase.',
    details: ['Pan-India delivery network', 'Real-time shipment tracking', 'Cash on delivery & online payment accepted']
  },
];

export default function RiceProcess() {
  return (
    <>
      <Navbar />

      {/* Hero */}
      <div className="bg-gradient-to-br from-primary-700 to-primary-500 text-white py-14 px-4 text-center">
        <div className="text-5xl mb-3">🌾</div>
        <h1 className="text-3xl font-bold mb-2">From Paddy to Plate</h1>
        <p className="text-primary-100 max-w-2xl mx-auto">Discover the meticulous 10-step journey that transforms raw paddy harvested from Tamil Nadu's fertile fields into the premium rice that arrives at your doorstep.</p>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-primary-200 hidden sm:block" />

          <div className="space-y-8">
            {steps.map((step, i) => (
              <div key={i} className="relative flex gap-6 sm:pl-4">
                {/* Icon bubble */}
                <div className="relative shrink-0">
                  <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center text-xl shadow-lg z-10 relative">
                    {step.icon}
                  </div>
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-400 text-gray-900 rounded-full text-xs font-bold flex items-center justify-center">{i + 1}</span>
                </div>

                {/* Content */}
                <div className="card flex-1 border-l-4 border-primary-400">
                  <h3 className="text-lg font-bold text-primary-700 mb-2">{step.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed mb-3">{step.desc}</p>
                  <ul className="space-y-1">
                    {step.details.map((d, j) => (
                      <li key={j} className="text-xs text-gray-500 flex items-start gap-2">
                        <span className="text-primary-500 mt-0.5">•</span>{d}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-12 text-center bg-primary-50 border border-primary-200 rounded-2xl p-8">
          <div className="text-4xl mb-3">🍚</div>
          <h2 className="text-xl font-bold text-primary-700 mb-2">Experience the Difference</h2>
          <p className="text-gray-600 text-sm mb-6">Now that you know the care that goes into every grain, taste the difference with Apple Hi Tech Modern Rice Mill.</p>
          <Link to="/products" className="btn-primary px-8 py-3 text-base">Shop Premium Rice →</Link>
        </div>
      </div>

      <Footer />
    </>
  );
}
