#!/bin/bash

# Create directory for university background images
mkdir -p public/images/universities

echo "Downloading university background images..."

# Sydney Universities
curl -L "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=100&w=2880" -o public/images/universities/sydney-1.jpg
curl -L "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?q=100&w=2880" -o public/images/universities/sydney-2.jpg
curl -L "https://images.unsplash.com/photo-1624138784614-87fd1b6528f8?q=100&w=2880" -o public/images/universities/sydney-3.jpg
curl -L "https://images.unsplash.com/photo-1528072164453-f4e0294c5833?q=100&w=2880" -o public/images/universities/sydney-4.jpg
curl -L "https://images.unsplash.com/photo-1559827260-dc66d52bef19?q=100&w=2880" -o public/images/universities/sydney-5.jpg
curl -L "https://images.unsplash.com/photo-1582826021253-4a6e9d6d7934?q=100&w=2880" -o public/images/universities/sydney-6.jpg

# Melbourne Universities
curl -L "https://images.unsplash.com/photo-1514395462725-fb4566210144?q=100&w=2880" -o public/images/universities/melbourne-1.jpg
curl -L "https://images.unsplash.com/photo-1587134160474-cffbfc5f7f9c?q=100&w=2880" -o public/images/universities/melbourne-2.jpg
curl -L "https://images.unsplash.com/photo-1545044846-351ba102b6d5?q=100&w=2880" -o public/images/universities/melbourne-3.jpg
curl -L "https://images.unsplash.com/photo-1600585152220-90363fe7e115?q=100&w=2880" -o public/images/universities/melbourne-4.jpg

# Adelaide Universities
curl -L "https://images.unsplash.com/photo-1523287562758-66c7fc58967f?q=100&w=2880" -o public/images/universities/adelaide-1.jpg
curl -L "https://images.unsplash.com/photo-1576495199011-eb94736d05d6?q=100&w=2880" -o public/images/universities/adelaide-2.jpg
curl -L "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=100&w=2880" -o public/images/universities/adelaide-3.jpg

# Queensland Universities
curl -L "https://images.unsplash.com/photo-1595138203583-59e88c93a704?q=100&w=2880" -o public/images/universities/queensland-1.jpg
curl -L "https://images.unsplash.com/photo-1598948485421-33a1655d3c18?q=100&w=2880" -o public/images/universities/queensland-2.jpg
curl -L "https://images.unsplash.com/photo-1496568816309-51d7c20e3b21?q=100&w=2880" -o public/images/universities/queensland-3.jpg
curl -L "https://images.unsplash.com/photo-1615092296061-e2ccfeb2f3d6?q=100&w=2880" -o public/images/universities/queensland-4.jpg

# Canberra Universities
curl -L "https://images.unsplash.com/photo-1464852045489-bccb7d17fe39?q=100&w=2880" -o public/images/universities/canberra-1.jpg
curl -L "https://images.unsplash.com/photo-1580829572823-6f87af61c8d2?q=100&w=2880" -o public/images/universities/canberra-2.jpg
curl -L "https://images.unsplash.com/photo-1484820540004-14229fe36ca4?q=100&w=2880" -o public/images/universities/canberra-3.jpg

# Auckland Universities
curl -L "https://images.unsplash.com/photo-1507699622108-4be3abd695ad?q=100&w=2880" -o public/images/universities/auckland-1.jpg
curl -L "https://images.unsplash.com/photo-1589825617574-e8ab99de93df?q=100&w=2880" -o public/images/universities/auckland-2.jpg
curl -L "https://images.unsplash.com/photo-1568454537842-d933259bb258?q=100&w=2880" -o public/images/universities/auckland-3.jpg
curl -L "https://images.unsplash.com/photo-1602739093991-e576ff0cf18f?q=100&w=2880" -o public/images/universities/auckland-4.jpg
curl -L "https://images.unsplash.com/photo-1503435980610-a51f3ddfee50?q=100&w=2880" -o public/images/universities/auckland-5.jpg
curl -L "https://images.unsplash.com/photo-1489619547086-9660f7e6136b?q=100&w=2880" -o public/images/universities/auckland-6.jpg

echo "✅ All images downloaded successfully!"
echo "📁 Images saved to: public/images/universities/"
echo "📊 Total images: 26"
