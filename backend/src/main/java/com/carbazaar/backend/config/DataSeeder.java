package com.carbazaar.backend.config;

import com.carbazaar.backend.modules.booking.model.Booking;
import com.carbazaar.backend.modules.booking.model.BookingStatus;
import com.carbazaar.backend.modules.booking.repository.BookingRepository;
import com.carbazaar.backend.modules.car.model.Car;
import com.carbazaar.backend.modules.car.model.CarImage;
import com.carbazaar.backend.modules.car.model.CarStatus;
import com.carbazaar.backend.modules.car.model.FuelType;
import com.carbazaar.backend.modules.car.model.Transmission;
import com.carbazaar.backend.modules.car.repository.CarRepository;
import com.carbazaar.backend.modules.document.model.DocStatus;
import com.carbazaar.backend.modules.document.model.DocType;
import com.carbazaar.backend.modules.document.model.Document;
import com.carbazaar.backend.modules.document.repository.DocumentRepository;
import com.carbazaar.backend.modules.negotiation.model.Offer;
import com.carbazaar.backend.modules.negotiation.model.OfferStatus;
import com.carbazaar.backend.modules.negotiation.repository.OfferRepository;
import com.carbazaar.backend.modules.payment.model.Payment;
import com.carbazaar.backend.modules.payment.model.PaymentStatus;
import com.carbazaar.backend.modules.payment.repository.PaymentRepository;
import com.carbazaar.backend.modules.review.model.Review;
import com.carbazaar.backend.modules.review.repository.ReviewRepository;
import com.carbazaar.backend.modules.user.model.Role;
import com.carbazaar.backend.modules.user.model.User;
import com.carbazaar.backend.modules.user.model.UserStatus;
import com.carbazaar.backend.modules.user.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.UUID;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CarRepository carRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private OfferRepository offerRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private DocumentRepository documentRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() > 0) {
            return; // Already seeded
        }

        // 1. Seed Users
        User admin = User.builder()
                .name("Admin System")
                .email("admin@carbazaar.com")
                .phone("9999999999")
                .password(passwordEncoder.encode("password123"))
                .role(Role.ADMIN)
                .createdDate(LocalDateTime.now())
                .status(UserStatus.ACTIVE)
                .build();

        User seller = User.builder()
                .name("John Seller")
                .email("seller@carbazaar.com")
                .phone("8888888888")
                .password(passwordEncoder.encode("password123"))
                .role(Role.SELLER)
                .createdDate(LocalDateTime.now())
                .status(UserStatus.ACTIVE)
                .build();

        User customer = User.builder()
                .name("Alice Customer")
                .email("customer@carbazaar.com")
                .phone("7777777777")
                .password(passwordEncoder.encode("password123"))
                .role(Role.CUSTOMER)
                .createdDate(LocalDateTime.now())
                .status(UserStatus.ACTIVE)
                .build();

        User dealer = User.builder()
                .name("Metro Auto Dealer")
                .email("dealer@carbazaar.com")
                .phone("6666666666")
                .password(passwordEncoder.encode("password123"))
                .role(Role.DEALER)
                .createdDate(LocalDateTime.now())
                .status(UserStatus.ACTIVE)
                .build();

        userRepository.saveAll(Arrays.asList(admin, seller, customer, dealer));

        // 2. Seed Cars
        Car car1 = Car.builder()
                .seller(seller)
                .brand("BMW")
                .model("X5")
                .variant("xDrive30d Luxury Line")
                .year(2021)
                .fuelType(FuelType.DIESEL)
                .transmission(Transmission.AUTOMATIC)
                .kmDriven(28000)
                .price(6500000.0)
                .location("Delhi")
                .ownerCount(1)
                .insuranceDetails("Comprehensive Insurance valid till Dec 2026")
                .rcDetails("DL3C-XX-XXXX")
                .status(CarStatus.AVAILABLE)
                .createdDate(LocalDateTime.now().minusDays(10))
                .build();

        CarImage img1_1 = CarImage.builder().car(car1).imageUrl("https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&q=80&w=800").build();
        CarImage img1_2 = CarImage.builder().car(car1).imageUrl("https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=800").build();
        car1.setImages(Arrays.asList(img1_1, img1_2));

        Car car2 = Car.builder()
                .seller(seller)
                .brand("Audi")
                .model("A6")
                .variant("45 TFSI Technology")
                .year(2020)
                .fuelType(FuelType.PETROL)
                .transmission(Transmission.AUTOMATIC)
                .kmDriven(42000)
                .price(4500000.0)
                .location("Mumbai")
                .ownerCount(2)
                .insuranceDetails("Zero Depreciation valid till Oct 2026")
                .rcDetails("MH02-YY-YYYY")
                .status(CarStatus.AVAILABLE)
                .createdDate(LocalDateTime.now().minusDays(8))
                .build();

        CarImage img2_1 = CarImage.builder().car(car2).imageUrl("https://images.unsplash.com/photo-1606896328312-32b036c7a40b?auto=format&fit=crop&q=80&w=800").build();
        car2.setImages(Arrays.asList(img2_1));

        Car car3 = Car.builder()
                .seller(dealer)
                .brand("Hyundai")
                .model("Creta")
                .variant("1.6 SX Executive")
                .year(2019)
                .fuelType(FuelType.PETROL)
                .transmission(Transmission.MANUAL)
                .kmDriven(53000)
                .price(1050000.0)
                .location("Delhi")
                .ownerCount(1)
                .insuranceDetails("Third Party Cover valid till Aug 2026")
                .rcDetails("DL8C-ZZ-ZZZZ")
                .status(CarStatus.AVAILABLE)
                .createdDate(LocalDateTime.now().minusDays(5))
                .build();

        CarImage img3_1 = CarImage.builder().car(car3).imageUrl("https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=800").build();
        car3.setImages(Arrays.asList(img3_1));

        Car car4 = Car.builder()
                .seller(dealer)
                .brand("Tesla")
                .model("Model 3")
                .variant("Long Range Dual Motor")
                .year(2022)
                .fuelType(FuelType.ELECTRIC)
                .transmission(Transmission.AUTOMATIC)
                .kmDriven(15000)
                .price(3800000.0)
                .location("Mumbai")
                .ownerCount(1)
                .insuranceDetails("Comprehensive valid till June 2027")
                .rcDetails("MH14-AA-BBBB")
                .status(CarStatus.PENDING_VERIFICATION)
                .createdDate(LocalDateTime.now().minusDays(1))
                .build();

        CarImage img4_1 = CarImage.builder().car(car4).imageUrl("https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&q=80&w=800").build();
        car4.setImages(Arrays.asList(img4_1));

        carRepository.saveAll(Arrays.asList(car1, car2, car3, car4));

        // 3. Seed Reviews
        Review rev1 = Review.builder()
                .reviewer(customer)
                .car(car1)
                .rating(5)
                .comment("Car is in pristine condition. Test drove it last weekend and it runs like a charm!")
                .createdDate(LocalDateTime.now().minusDays(3))
                .build();
        
        Review rev2 = Review.builder()
                .reviewer(customer)
                .car(car2)
                .rating(4)
                .comment("Very smooth driving experience. Minor scratch on the rear bumper but overall great.")
                .createdDate(LocalDateTime.now().minusDays(2))
                .build();

        reviewRepository.saveAll(Arrays.asList(rev1, rev2));

        // 4. Seed Offers
        Offer off1 = Offer.builder()
                .car(car1)
                .buyer(customer)
                .offerAmount(6200000.0)
                .status(OfferStatus.PENDING)
                .createdDate(LocalDateTime.now().minusDays(2))
                .build();
        
        Offer off2 = Offer.builder()
                .car(car2)
                .buyer(customer)
                .offerAmount(4200000.0)
                .status(OfferStatus.ACCEPTED)
                .createdDate(LocalDateTime.now().minusDays(4))
                .build();

        offerRepository.saveAll(Arrays.asList(off1, off2));

        // 5. Seed Bookings
        Booking book1 = Booking.builder()
                .user(customer)
                .car(car2)
                .bookingDate(LocalDateTime.now().plusDays(2))
                .status(BookingStatus.APPROVED)
                .build();

        Booking book2 = Booking.builder()
                .user(customer)
                .car(car1)
                .bookingDate(LocalDateTime.now().plusDays(5))
                .status(BookingStatus.PENDING)
                .build();

        bookingRepository.saveAll(Arrays.asList(book1, book2));

        // 6. Seed Payments
        Payment pay1 = Payment.builder()
                .user(customer)
                .booking(book1)
                .amount(50000.0) // booking booking fee
                .transactionId("TXN-STRIPE-SEED123")
                .status(PaymentStatus.SUCCESS)
                .createdDate(LocalDateTime.now().minusDays(3))
                .build();

        paymentRepository.save(pay1);

        // 7. Seed Documents
        Document doc1 = Document.builder()
                .car(car1)
                .docType(DocType.RC_BOOK)
                .fileUrl("https://carbazaar-s3-bucket.s3.amazonaws.com/rc_book/seed_rc.pdf")
                .status(DocStatus.VERIFIED)
                .uploadedDate(LocalDateTime.now().minusDays(10))
                .build();

        Document doc2 = Document.builder()
                .car(car1)
                .docType(DocType.INSURANCE)
                .fileUrl("https://carbazaar-s3-bucket.s3.amazonaws.com/insurance/seed_ins.pdf")
                .status(DocStatus.VERIFIED)
                .uploadedDate(LocalDateTime.now().minusDays(10))
                .build();

        Document doc3 = Document.builder()
                .car(car4)
                .docType(DocType.RC_BOOK)
                .fileUrl("https://carbazaar-s3-bucket.s3.amazonaws.com/rc_book/seed_tesla_rc.pdf")
                .status(DocStatus.PENDING)
                .uploadedDate(LocalDateTime.now().minusDays(1))
                .build();

        documentRepository.saveAll(Arrays.asList(doc1, doc2, doc3));
    }
}
