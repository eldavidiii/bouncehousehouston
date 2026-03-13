"""
Seed data management command for Bounce House Houston.
Creates sample categories, inflatables, delivery zones, add-ons, and pricing rules.
Run: python manage.py seed_data
"""
from django.core.management.base import BaseCommand
from decimal import Decimal


class Command(BaseCommand):
    help = 'Load sample data for Bounce House Houston'

    def handle(self, *args, **options):
        self.stdout.write('🎪 Seeding Bounce House Houston data...')
        self._create_categories()
        self._create_addons()
        self._create_delivery_zones()
        self._create_inflatables()
        self._create_pricing_rules()
        self.stdout.write(self.style.SUCCESS('✅ Seed data loaded successfully!'))

    def _create_categories(self):
        from apps.catalog.models import Category
        categories = [
            {'name': 'Classic Bouncers', 'slug': 'classic-bouncers', 'icon': '🏰', 'sort_order': 1,
             'description': 'Traditional bounce houses perfect for all ages. Our most popular category!'},
            {'name': 'Combo Units', 'slug': 'combo-units', 'icon': '🎡', 'sort_order': 2,
             'description': 'Bounce houses with slides, climbers, and extra features for double the fun.'},
            {'name': 'Water Slides', 'slug': 'water-slides', 'icon': '💦', 'sort_order': 3,
             'description': 'Beat the Houston heat with our exciting wet water slides!'},
            {'name': 'Obstacle Courses', 'slug': 'obstacle-courses', 'icon': '🏆', 'sort_order': 4,
             'description': 'Competitive fun for kids and adults alike. Great for parties and team events.'},
            {'name': 'Interactive Games', 'slug': 'interactive-games', 'icon': '🎮', 'sort_order': 5,
             'description': 'Carnival games, jousting, and interactive inflatable entertainment.'},
        ]
        for cat_data in categories:
            Category.objects.get_or_create(slug=cat_data['slug'], defaults=cat_data)
        self.stdout.write(f'  Created {len(categories)} categories')

    def _create_addons(self):
        from apps.pricing.models import Addon
        addons = [
            {'name': 'Standard Generator', 'slug': 'generator-standard', 'price': Decimal('75.00'), 'sort_order': 1,
             'description': 'Perfect for parks and venues without power outlets. Powers one inflatable.'},
            {'name': 'Large Generator', 'slug': 'generator-large', 'price': Decimal('125.00'), 'sort_order': 2,
             'description': 'Powers two or more inflatables. Required for large obstacle courses.'},
            {'name': 'Tables & Chairs (10-pack)', 'slug': 'tables-chairs', 'price': Decimal('45.00'), 'sort_order': 3,
             'description': '1 folding table and 10 chairs for your guests.'},
            {'name': 'Snow Cone Machine', 'slug': 'snow-cone-machine', 'price': Decimal('65.00'), 'sort_order': 4,
             'description': 'Includes machine and supplies for 50+ servings. Operator not included.'},
            {'name': 'Cotton Candy Machine', 'slug': 'cotton-candy-machine', 'price': Decimal('65.00'), 'sort_order': 5,
             'description': 'Includes machine and supplies for 50+ servings.'},
        ]
        for addon_data in addons:
            Addon.objects.get_or_create(slug=addon_data['slug'], defaults=addon_data)
        self.stdout.write(f'  Created {len(addons)} add-ons')

    def _create_delivery_zones(self):
        from apps.pricing.models import DeliveryZone
        zones = [
            {
                'name': 'Houston Inner Loop',
                'delivery_fee': Decimal('0.00'),
                'distance_description': 'Within Loop 610',
                'zip_codes': ['77001', '77002', '77003', '77004', '77005', '77006', '77007', '77008', '77009',
                              '77010', '77019', '77020', '77021', '77022', '77023', '77024', '77025', '77026',
                              '77027', '77028', '77029', '77030', '77031', '77032', '77033', '77041', '77042',
                              '77043', '77045', '77046', '77047', '77048', '77054', '77055', '77056', '77057',
                              '77058', '77063', '77064', '77065', '77066', '77081', '77082', '77083', '77085',
                              '77087', '77088', '77091', '77092', '77093', '77094', '77095', '77096', '77098'],
            },
            {
                'name': 'Katy',
                'delivery_fee': Decimal('50.00'),
                'distance_description': 'Katy, TX — approx. 25 miles west of Houston',
                'zip_codes': ['77449', '77450', '77451', '77492', '77493', '77494'],
            },
            {
                'name': 'Sugar Land / Missouri City',
                'delivery_fee': Decimal('50.00'),
                'distance_description': 'Sugar Land & Missouri City — approx. 20 miles southwest',
                'zip_codes': ['77478', '77479', '77498', '77459', '77489'],
            },
            {
                'name': 'Pearland',
                'delivery_fee': Decimal('60.00'),
                'distance_description': 'Pearland, TX — approx. 20 miles south of Houston',
                'zip_codes': ['77581', '77584', '77588'],
            },
            {
                'name': 'The Woodlands / Spring',
                'delivery_fee': Decimal('75.00'),
                'distance_description': 'The Woodlands & Spring — approx. 30 miles north',
                'zip_codes': ['77380', '77381', '77382', '77384', '77385', '77386', '77389', '77373', '77379', '77388'],
            },
            {
                'name': 'Baytown / Pasadena',
                'delivery_fee': Decimal('60.00'),
                'distance_description': 'Baytown & Pasadena — approx. 25 miles east',
                'zip_codes': ['77520', '77521', '77522', '77506', '77503', '77504', '77505', '77507', '77508'],
            },
        ]
        for zone_data in zones:
            DeliveryZone.objects.get_or_create(name=zone_data['name'], defaults=zone_data)
        self.stdout.write(f'  Created {len(zones)} delivery zones')

    def _create_inflatables(self):
        from apps.catalog.models import Category, Inflatable
        data = [
            {
                'title': 'Classic Castle Bouncer',
                'slug': 'classic-castle-bouncer',
                'category': 'classic-bouncers',
                'short_description': 'The ultimate classic bounce house for kids ages 3-10. Castle design with safety walls and mesh windows.',
                'description': 'Our #1 most popular rental! The Classic Castle Bouncer features a timeless castle design with four corner towers, colorful banners, and full mesh safety walls so parents can always see inside. Fits perfectly in most backyards and is a guaranteed hit at any birthday party.',
                'base_price': Decimal('150.00'), 'weekday_price': Decimal('125.00'), 'weekend_price': Decimal('175.00'), 'holiday_price': Decimal('200.00'),
                'length_ft': Decimal('15'), 'width_ft': Decimal('15'), 'height_ft': Decimal('12'),
                'wet_dry': 'dry', 'age_recommendation': 'Ages 3–12', 'capacity': 8,
                'power_requirements': '1 standard 20-amp outlet (within 50 ft)',
                'setup_requirements': 'Level grassy or concrete surface, 20×20 ft minimum',
                'featured': True,
            },
            {
                'title': 'Rainbow Slide Combo',
                'slug': 'rainbow-slide-combo',
                'category': 'combo-units',
                'short_description': 'Bounce house with built-in slide, climber wall, and basketball hoop. Hours of non-stop fun!',
                'description': 'The Rainbow Slide Combo delivers maximum value with a full bounce area, a rock-climbing wall, a steep slide, and a mini basketball hoop inside. Kids will keep coming back for more — this unit has something for every child.',
                'base_price': Decimal('225.00'), 'weekday_price': Decimal('195.00'), 'weekend_price': Decimal('249.00'), 'holiday_price': Decimal('279.00'),
                'length_ft': Decimal('20'), 'width_ft': Decimal('18'), 'height_ft': Decimal('15'),
                'wet_dry': 'dry', 'age_recommendation': 'Ages 3–14', 'capacity': 10,
                'power_requirements': '1 standard 20-amp outlet (within 50 ft)',
                'setup_requirements': 'Level grassy or concrete surface, 25×22 ft minimum',
                'featured': True,
            },
            {
                'title': 'Tropical Water Slide',
                'slug': 'tropical-water-slide',
                'category': 'water-slides',
                'short_description': 'Massive 18-foot wet water slide with palm tree theme. Pool at the bottom for a splash landing!',
                'description': "Beat the Houston heat with our Tropical Water Slide! At 18 feet tall, this giant water slide is the showstopper of any summer party. Features a large splash pool at the bottom, climbing steps, and two lane racing option. Kids and adults love it equally.",
                'base_price': Decimal('325.00'), 'weekday_price': Decimal('279.00'), 'weekend_price': Decimal('350.00'), 'holiday_price': Decimal('399.00'),
                'length_ft': Decimal('30'), 'width_ft': Decimal('15'), 'height_ft': Decimal('18'),
                'wet_dry': 'wet', 'age_recommendation': 'Ages 5–Adult', 'capacity': 5,
                'power_requirements': '1 standard 20-amp outlet (within 50 ft)',
                'setup_requirements': 'Level grassy surface only, 35×20 ft minimum, water access required',
                'featured': True,
            },
            {
                'title': 'Splash & Bounce Water Combo',
                'slug': 'splash-bounce-water-combo',
                'category': 'water-slides',
                'short_description': 'The best of both worlds — a bounce area AND a water slide in one unit!',
                'description': 'Our most popular summer rental! The Splash & Bounce combo features a large bounce area, a built-in water slide, and a splash pool. This unit is designed for both wet and dry use, so you can choose based on your party needs.',
                'base_price': Decimal('299.00'), 'weekday_price': Decimal('265.00'), 'weekend_price': Decimal('325.00'), 'holiday_price': Decimal('365.00'),
                'length_ft': Decimal('24'), 'width_ft': Decimal('18'), 'height_ft': Decimal('14'),
                'wet_dry': 'both', 'age_recommendation': 'Ages 4–Adult', 'capacity': 8,
                'power_requirements': '1 standard 20-amp outlet (within 50 ft)',
                'setup_requirements': 'Level grassy surface, 28×22 ft minimum, water access for wet mode',
                'featured': True,
            },
            {
                'title': 'Obstacle Course Challenge',
                'slug': 'obstacle-course-challenge',
                'category': 'obstacle-courses',
                'short_description': '50-foot competitive obstacle course with tunnels, climbing walls, and race lanes for 2 competitors.',
                'description': 'Our flagship obstacle course is the ultimate competitive attraction. Two side-by-side racing lanes let competitors go head-to-head through pop-ups, tunnels, climbing walls, and a final slide. Perfect for birthday parties, corporate events, and school days.',
                'base_price': Decimal('449.00'), 'weekday_price': Decimal('395.00'), 'weekend_price': Decimal('475.00'), 'holiday_price': Decimal('525.00'),
                'length_ft': Decimal('50'), 'width_ft': Decimal('15'), 'height_ft': Decimal('14'),
                'wet_dry': 'dry', 'age_recommendation': 'Ages 5–Adult', 'capacity': 4,
                'power_requirements': '2 standard 20-amp outlets on separate circuits (within 50 ft)',
                'setup_requirements': 'Level grassy or concrete surface, 55×20 ft minimum',
                'featured': True,
            },
            {
                'title': 'Princess Palace Bouncer',
                'slug': 'princess-palace-bouncer',
                'category': 'classic-bouncers',
                'short_description': 'A magical pink and purple princess castle with glitter crowns and fairy tale design.',
                'description': 'Every little girl deserves to feel like a princess on her special day. The Princess Palace features a pink and purple castle design, glitter crowns on the towers, and a large bouncing area big enough for the whole court.',
                'base_price': Decimal('165.00'), 'weekday_price': Decimal('140.00'), 'weekend_price': Decimal('185.00'), 'holiday_price': Decimal('210.00'),
                'length_ft': Decimal('15'), 'width_ft': Decimal('15'), 'height_ft': Decimal('13'),
                'wet_dry': 'dry', 'age_recommendation': 'Ages 2–10', 'capacity': 8,
                'power_requirements': '1 standard 20-amp outlet (within 50 ft)',
                'setup_requirements': 'Level grassy or concrete surface, 18×18 ft minimum',
                'featured': False,
            },
            {
                'title': 'Sports Arena Combo',
                'slug': 'sports-arena-combo',
                'category': 'combo-units',
                'short_description': 'Sports-themed combo with basketball hoop, soccer kick zone, and a slide. Perfect for young athletes!',
                'description': 'The Sports Arena is the go-to for sports-lover parties. Featuring a basketball hoop, soccer scoring area, climbing wall, and slide all in one unit, this combo keeps kids active and engaged all day.',
                'base_price': Decimal('245.00'), 'weekday_price': Decimal('215.00'), 'weekend_price': Decimal('270.00'), 'holiday_price': Decimal('299.00'),
                'length_ft': Decimal('22'), 'width_ft': Decimal('18'), 'height_ft': Decimal('15'),
                'wet_dry': 'dry', 'age_recommendation': 'Ages 4–14', 'capacity': 10,
                'power_requirements': '1 standard 20-amp outlet (within 50 ft)',
                'setup_requirements': 'Level surface, 26×22 ft minimum',
                'featured': False,
            },
            {
                'title': 'Dino Dig Adventure Bouncer',
                'slug': 'dino-dig-adventure-bouncer',
                'category': 'classic-bouncers',
                'short_description': 'Jurassic-themed bounce house with T-Rex graphics and prehistoric adventure design. Kids love it!',
                'description': "Roar into party time with the Dino Dig Adventure Bouncer! This dinosaur-themed bounce house features giant T-Rex graphics, footprint floor design, and eye-catching prehistoric colors. It's a guaranteed conversation starter.",
                'base_price': Decimal('155.00'), 'weekday_price': Decimal('129.00'), 'weekend_price': Decimal('175.00'), 'holiday_price': Decimal('199.00'),
                'length_ft': Decimal('15'), 'width_ft': Decimal('15'), 'height_ft': Decimal('12'),
                'wet_dry': 'dry', 'age_recommendation': 'Ages 3–12', 'capacity': 8,
                'power_requirements': '1 standard 20-amp outlet',
                'setup_requirements': 'Level surface, 18×18 ft minimum',
                'featured': False,
            },
            {
                'title': 'Giant Inflatable Slide (Dry)',
                'slug': 'giant-inflatable-dry-slide',
                'category': 'interactive-games',
                'short_description': '18-foot towering dry slide. No water needed! Perfect for any outdoor event.',
                'description': 'When you want the excitement of a giant slide without the water mess, our Giant Dry Slide is the answer. At 18 feet tall, it provides an exhilarating ride and is safe for grass, concrete, and most outdoor surfaces.',
                'base_price': Decimal('295.00'), 'weekday_price': Decimal('260.00'), 'weekend_price': Decimal('325.00'), 'holiday_price': Decimal('365.00'),
                'length_ft': Decimal('28'), 'width_ft': Decimal('14'), 'height_ft': Decimal('18'),
                'wet_dry': 'dry', 'age_recommendation': 'Ages 5–Adult', 'capacity': 3,
                'power_requirements': '1 standard 20-amp outlet',
                'setup_requirements': 'Level surface, 32×18 ft minimum',
                'featured': False,
            },
            {
                'title': 'Jousting Arena',
                'slug': 'jousting-arena',
                'category': 'interactive-games',
                'short_description': 'Inflatable jousting platform with two pedestals, foam jousting sticks, and a safety mat. Adults & teens love it!',
                'description': 'Step into the arena! Our Jousting game lets two competitors face off on elevated pedestals with foam jousting sticks. Safe, hilarious, and endlessly entertaining — a crowd favorite at every event. Helmets and sticks included.',
                'base_price': Decimal('195.00'), 'weekday_price': Decimal('165.00'), 'weekend_price': Decimal('215.00'), 'holiday_price': Decimal('240.00'),
                'length_ft': Decimal('18'), 'width_ft': Decimal('12'), 'height_ft': Decimal('8'),
                'wet_dry': 'dry', 'age_recommendation': 'Ages 8–Adult', 'capacity': 2,
                'power_requirements': '1 standard 20-amp outlet',
                'setup_requirements': 'Level surface, 22×16 ft minimum',
                'featured': False,
            },
        ]

        for item in data:
            cat_slug = item.pop('category')
            category = Category.objects.filter(slug=cat_slug).first()
            Inflatable.objects.get_or_create(
                slug=item['slug'],
                defaults={**item, 'category': category}
            )
        self.stdout.write(f'  Created {len(data)} inflatables')

    def _create_pricing_rules(self):
        from apps.pricing.models import PricingRule
        rules = [
            {
                'name': 'Weekend Uplift',
                'rule_type': 'weekend',
                'value_type': 'percentage',
                'value': Decimal('15.00'),
                'priority': 10,
                'notes': 'Applied on Saturdays and Sundays',
            },
            {
                'name': 'Holiday Uplift',
                'rule_type': 'holiday',
                'value_type': 'percentage',
                'value': Decimal('25.00'),
                'priority': 20,
                'notes': 'Applied on major US holidays',
            },
            {
                'name': 'Summer Peak Season',
                'rule_type': 'seasonal',
                'value_type': 'percentage',
                'value': Decimal('10.00'),
                'start_date': '2025-06-01',
                'end_date': '2025-08-31',
                'priority': 5,
                'notes': 'Summer season uplift June-August',
            },
        ]
        for rule_data in rules:
            PricingRule.objects.get_or_create(name=rule_data['name'], defaults=rule_data)
        self.stdout.write(f'  Created {len(rules)} pricing rules')
