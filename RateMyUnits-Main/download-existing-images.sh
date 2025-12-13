#!/bin/bash

# Create directory for university background images
mkdir -p public/images/universities

echo "Downloading existing background images..."

# Image 1
curl -L "https://cdn.pixabay.com/photo/2023/04/17/14/23/sydney-7932588_1280.jpg" -o public/images/universities/img-1.jpg

# Image 2
curl -L "https://www.sydney.edu.au/content/dam/campus-facilities-and-amenities/buildings/quadrangle/high-quad-shot1.jpg" -o public/images/universities/img-2.jpg

# Image 3
curl -L "https://www.timeshighereducation.com/student/sites/default/files/univeristy_of_sydney.jpg" -o public/images/universities/img-3.jpg

# Image 4
curl -L "https://www.sydney.edu.au/content/dam/corporate/images/faculty-of-engineering-and-information-technologies/about/_06i9558_web.jpg" -o public/images/universities/img-4.jpg

# Image 5
curl -L "https://www.unsw.edu.au/content/dam/images/unsw-wide/general/buildings-facilities/2025-02-general-campus-images/2025-02-17-General-Campus-images-SH04-0108.jpg/jcr:content/renditions/cq5dam.web.1920.1920.jpeg" -o public/images/universities/img-5.jpg

# Image 6
curl -L "https://www.unimelb.edu.au/__data/assets/image/0012/3798804/video.jpg" -o public/images/universities/img-6.jpg

# Image 7
curl -L "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=100&w=2880&auto=format&fit=crop" -o public/images/universities/img-7.jpg

# Image 8
curl -L "https://college.adelaide.edu.au/app/uploads/2022/11/uni-of-adelaide-banner.jpg" -o public/images/universities/img-8.jpg

# Image 9
curl -L "https://images.unsplash.com/photo-1668720548027-5562c4374eb0?q=100&w=2880&auto=format&fit=crop" -o public/images/universities/img-9.jpg

# Image 10
curl -L "https://images.unsplash.com/photo-1718535791810-ef3883dd9dcb?q=100&w=2880&auto=format&fit=crop" -o public/images/universities/img-10.jpg

# Image 11
curl -L "https://images.unsplash.com/photo-1546268060-2592ff93ee24?q=100&w=2880&auto=format&fit=crop" -o public/images/universities/img-11.jpg

# Image 12
curl -L "https://australianminingreview.com.au/wp-content/uploads/2024/09/shutterstock_2222194507.jpg" -o public/images/universities/img-12.jpg

# Image 13
curl -L "https://futurecampus.com.au/wp-content/uploads/2024/08/DJI_0230-scaled-1-e1724133693865.jpg" -o public/images/universities/img-13.jpg

# Image 14
curl -L "https://arcadia-studyabroad.s3.amazonaws.com/files/pages/university-of-auckland-business-school.jpg" -o public/images/universities/img-14.jpg

# Image 15
curl -L "https://student-cms.prd.timeshighereducation.com/sites/default/files/sydney_0.jpg" -o public/images/universities/img-15.jpg

# Image 16
curl -L "https://www.woodsbagot.com/wp-content/uploads/legacy/93/0-2048x1739.jpg" -o public/images/universities/img-16.jpg

# Image 17
curl -L "https://media2.architecturemedia.net/site_media/media/cache/4e/b3/4eb3ffb90d451a5c879420846ac3d8af.jpg" -o public/images/universities/img-17.jpg

echo "✅ All 17 images downloaded successfully!"
echo "📁 Images saved to: public/images/universities/"
