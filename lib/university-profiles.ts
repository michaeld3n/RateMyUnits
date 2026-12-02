// Profile shown at the top of each university page. Add a university here
// (plus its catalogue in lib/data) and the shared page picks it up.
export type UniversityProfile = { 
  name: string; 
  established: string; 
  location: string; 
  students: string; 
  description: string;
  logo: string;
  country: string;
  backgroundImage?: string;
  socialLinks?: {
    website?: string;
    instagram?: string;
    linkedin?: string;
    facebook?: string;
    twitter?: string;
    reddit?: string;
    wikipedia?: string;
  };
};

export const universityProfiles: Record<string, UniversityProfile> = {
  usyd: {
    name: 'University of Sydney',
    established: '1850',
    location: 'Sydney, Australia',
    students: '75,000+',
    description: 'The University of Sydney is Australia\'s oldest university (founded 1850) and consistently ranks among the world\'s top institutions. Located in the heart of Sydney across multiple campuses including Camperdown/Darlington, Cumberland, and Camden, the university is renowned for its historic sandstone architecture, world-class research facilities, and strong industry connections. With over 400 areas of study and a vibrant student community of 75,000, including 30,000+ international students from 170 countries, USYD offers an exceptional educational experience in one of the world\'s most liveable cities.',
    logo: 'https://www.caigeproject.org.au/wp-content/uploads/2016/08/USYD-Facebook-square-red-logo.jpg',
    country: 'Australia',
    backgroundImage: 'https://images.unsplash.com/photo-1668720548027-5562c4374eb0?q=80&w=2236&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    socialLinks: {
      website: 'https://www.sydney.edu.au',
      instagram: 'https://www.instagram.com/sydney_uni',
      linkedin: 'https://www.linkedin.com/school/university-of-sydney',
      facebook: 'https://www.facebook.com/sydneyuni',
      twitter: 'https://twitter.com/sydney_uni',
      reddit: 'https://www.reddit.com/r/usyd',
      wikipedia: 'https://en.wikipedia.org/wiki/University_of_Sydney'
    }
  },
  uoa: {
    name: 'University of Auckland',
    established: '1883',
    location: 'Auckland, New Zealand',
    students: '40,000+',
    description: 'The University of Auckland is New Zealand\'s largest and highest-ranked university. Established in 1883 and situated across five campuses (City, Grafton, Newmarket, Epsom, and Tai Tokerau), UoA is located in Auckland, the country\'s most diverse and cosmopolitan city. Home to over 43,000 students including 10,000+ international students from more than 120 countries, the university is recognized for its research excellence, innovative teaching methods, and strong Pacific focus. With eight faculties and two large research institutes, UoA offers comprehensive programs across arts, business, engineering, medical and health sciences, creative arts, law, and sciences.',
    logo: 'https://yt3.googleusercontent.com/RbbFtqxq1ZuxSTLipvnFYpI8eGclhRenzmj-KFJ9-c2_2gSZ9YTzHRkzgIu1aQw3PsCswppA=s900-c-k-c0x00ffffff-no-rj',
    country: 'New Zealand',
    backgroundImage: 'https://www.psbedu.paris/sites/default/files/styles/1_80_1920x1065/public/2025-09/UoA%20-%20Clock%20Tower.jpg.webp?itok=Fys0m9IY',
    socialLinks: {
      website: 'https://www.auckland.ac.nz',
      instagram: 'https://www.instagram.com/universityofauckland',
      linkedin: 'https://www.linkedin.com/school/university-of-auckland',
      facebook: 'https://www.facebook.com/UniOfAuckland',
      twitter: 'https://twitter.com/aucklanduni',
      reddit: 'https://www.reddit.com/r/universityofauckland',
      wikipedia: 'https://en.wikipedia.org/wiki/University_of_Auckland'
    }
  },
  unsw: {
    name: 'University of New South Wales',
    established: '1949',
    location: 'Sydney, Australia',
    students: '60,000+',
    description: 'UNSW Sydney is a world-leading research and teaching university renowned for its science, technology, engineering, business, and law programs. Founded in 1949 as a founding member of Australia\'s prestigious Group of Eight, UNSW is committed to advancing knowledge and solving real-world problems through innovative research and education. Located across three campuses in Sydney\'s eastern suburbs (Kensington, Paddington) and Canberra (ADFA), the university serves over 64,000 students, including 22,000+ international students from 130+ countries. UNSW is particularly recognized for its strong industry partnerships, entrepreneurial culture, and graduate employability outcomes.',
    logo: 'https://yt3.googleusercontent.com/X-KOdLUueDG3TjTYG04ZBEHPSrZqJ13tz6arnGPPhDbAaSXiAEFBdv2xfsedPV7fCFN0zHkG=s900-c-k-c0x00ffffff-no-rj',
    country: 'Australia',
    socialLinks: {
      website: 'https://www.unsw.edu.au',
      instagram: 'https://www.instagram.com/unsw',
      linkedin: 'https://www.linkedin.com/school/unsw',
      facebook: 'https://www.facebook.com/unsw',
      twitter: 'https://twitter.com/unsw',
      reddit: 'https://www.reddit.com/r/unsw',
      wikipedia: 'https://en.wikipedia.org/wiki/University_of_New_South_Wales'
    }
  },
  uwa: {
    name: 'University of Western Australia',
    established: '1911',
    location: 'Perth, Australia',
    students: '25,000+',
    description: 'The University of Western Australia is Australia\'s fourth-oldest university, founded in 1911 and consistently ranked among the world\'s top 100 institutions. Located on a beautiful riverside campus in Crawley, Perth, UWA is a founding member of the Group of Eight, Australia\'s leading research universities. With over 25,000 students and a strong focus on research, innovation, and industry engagement, UWA offers programs across eight broad disciplinary areas spanning business, law, arts, engineering, computer science, science, health and medical sciences, and mathematics.',
    logo: 'https://coursera-university-assets.s3.amazonaws.com/fa/e5fc20724e11e5bf36bff635f1f3bb/UWA-Full-Ver-CMYK3.png',
    country: 'Australia',
    backgroundImage: 'https://www.assethub.uwa.edu.au/api/public/content/9e1796e52c1247739fbba90a2c51b771?v=d9afcfb7',
    socialLinks: {
      website: 'https://www.uwa.edu.au',
      instagram: 'https://www.instagram.com/uwa_uni',
      linkedin: 'https://www.linkedin.com/school/university-of-western-australia',
      facebook: 'https://www.facebook.com/universityofwesternaustralia',
      twitter: 'https://twitter.com/uniofwa',
      reddit: 'https://www.reddit.com/r/uwa',
      wikipedia: 'https://en.wikipedia.org/wiki/University_of_Western_Australia'
    }
  }
};
