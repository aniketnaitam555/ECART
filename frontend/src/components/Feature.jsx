
import React from 'react';
import {
  Truck,
  ShieldCheck,
  Headphones,
  RefreshCcw
} from 'lucide-react';

const Features = () => {

  const features = [
    {
      icon: <Truck size={35} />,
      title: 'Free & Fast Delivery',
      description: 'Enjoy free shipping on orders above ₹499.',
    },
    {
      icon: <ShieldCheck size={35} />,
      title: 'Secure Payment',
      description: 'Your payments are safe with our secure checkout.',
    },
    {
      icon: <Headphones size={35} />,
      title: '24/7 Customer Support',
      description: 'We are always here to help you with your queries.',
    },
    {
      icon: <RefreshCcw size={35} />,
      title: 'Easy Returns',
      description: 'Hassle-free returns and easy refund process.',
    },
  ];

  return (
    <section className="w-full bg-gray-50 py-16 px-[7%]">

      {/* Section Heading */}
      <div className="text-center mb-12">

        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-3">
          Why Shop With Ecart?
        </h2>

        <p className="text-gray-500 text-lg">
          We provide the best shopping experience for you.
        </p>

      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 max-w-7xl mx-auto">

        {features.map((feature, index) => (

          <div
            key={index}
            className="bg-white p-8 rounded-2xl shadow-md
            hover:shadow-xl hover:-translate-y-2
            transition-all duration-300 text-center
            border border-gray-100"
          >

            {/* Icon */}
            <div className="w-20 h-20 mx-auto mb-5 rounded-full
            bg-gradient-to-r from-blue-100 to-purple-100
            flex items-center justify-center text-purple-600">

              {feature.icon}

            </div>

            {/* Title */}
            <h3 className="text-xl font-bold text-gray-800 mb-3">
              {feature.title}
            </h3>

            {/* Description */}
            <p className="text-gray-500 leading-relaxed">
              {feature.description}
            </p>

          </div>

        ))}

      </div>

    </section>
  );
};

export default Features;
