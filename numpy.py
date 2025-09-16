import numpy as np
import pandas as pd

# ============================================================
# 1. USERS & AUTHENTICATION
# ============================================================

users_db = {
    "alice": {"password": "1234", "email": "alice@mail.com"},
    "bob": {"password": "abcd", "email": "bob@mail.com"},
    "admin": {"password": "admin", "email": "admin@system.com"}
}
current_user = None

def register():
    print("\n--- User Registration ---")
    username = input("Choose a username: ")
    if username in users_db:
        print(f"⚠️ User '{username}' is already registered.")
        print(f"Details: {users_db[username]}")
        return False
    password = input("Choose a password: ")
    email = input("Enter your email: ")
    users_db[username] = {"password": password, "email": email}
    print(f"✅ User '{username}' registered successfully!")
    return True

def login():
    global current_user
    print("\n--- Login ---")
    username = input("Username: ")
    password = input("Password: ")
    if username in users_db and users_db[username]["password"] == password:
        current_user = username
        print(f"✅ Welcome, {username}!")
        print(f"Your details: {users_db[username]}")
        return True
    else:
        print("❌ Invalid username or password.")
        return False

# ============================================================
# 2. CINEMA SEATS & BOOKING LOGIC
# ============================================================

def create_cinema_layout(rows, cols, seat_categories=None):
    """
    Seat codes:
    0: Standard Available, 1: Standard Booked
    2: Premium Available, 3: Premium Booked
    4: VIP Available, 5: VIP Booked
    6: Balcony Available, 7: Balcony Booked
    """
    layout = np.zeros((rows, cols), dtype=int)
    if seat_categories:
        for seat_type, positions in seat_categories.items():
            for r, c in positions:
                if seat_type == "premium":
                    layout[r, c] = 2
                elif seat_type == "vip":
                    layout[r, c] = 4
                elif seat_type == "balcony":
                    layout[r, c] = 6
    return layout

def display_seats(layout):
    print("\n--- Seat Layout ---")
    print("  " + " ".join([str(i) for i in range(layout.shape[1])]))
    for r_idx, row in enumerate(layout):
        row_str = f"{r_idx} "
        for seat in row:
            row_str += {
                0: "A ", 1: "X ",
                2: "P ", 3: "B ",
                4: "V ", 5: "W ",
                6: "L ", 7: "M "
            }[seat]
        print(row_str)
    print("A: Std Avail, X: Std Booked, P: Prem Avail, B: Prem Booked")
    print("V: VIP Avail, W: VIP Booked, L: Balc Avail, M: Balc Booked")
    print("-------------------")

def book_seat(layout, row, col):
    if 0 <= row < layout.shape[0] and 0 <= col < layout.shape[1]:
        status = layout[row, col]
        if status % 2 == 0:  # even = available
            layout[row, col] = status + 1  # mark as booked
            return True, status
        return False, None
    return False, None

def cancel_booking(layout, row, col):
    if 0 <= row < layout.shape[0] and 0 <= col < layout.shape[1]:
        status = layout[row, col]
        if status % 2 == 1:  # odd = booked
            layout[row, col] = status - 1  # back to available
            return True
    return False

# ============================================================
# 3. MOVIES, SHOWTIMES, PRICES
# ============================================================

movies_df = pd.DataFrame({
    'MovieID': [101, 102],
    'Title': ['Inception', 'The Matrix'],
    'Genre': ['Sci-Fi', 'Sci-Fi'],
    'Duration_min': [148, 136],
    'Price_Standard': [10.00, 9.50],
    'Price_Premium': [15.00, 14.00],
    'Price_VIP': [20.00, 18.00],
    'Price_Balcony': [12.00, 11.00]
})

showtimes_df = pd.DataFrame({
    'ShowtimeID': [1, 2],
    'MovieID': [101, 102],
    'Time': ['10:00', '14:30'],
    'CinemaHall': ['Hall 1', 'Hall 2'],
    'Rows': [5, 5],
    'Cols': [8, 8],
    'SeatCategories': [
        {
            "premium": [(0,0), (0,7)],
            "vip": [(2,3), (2,4)],
            "balcony": [(4,0), (4,7)]
        },
        {
            "premium": [(0,0), (0,7)],
            "vip": [(2,2), (2,5)],
            "balcony": [(4,3), (4,4)]
        }
    ]
})

cinema_layouts = {}
for _, row in showtimes_df.iterrows():
    cinema_layouts[row['ShowtimeID']] = create_cinema_layout(
        row['Rows'], row['Cols'], row['SeatCategories']
    )

# ============================================================
# 4. DISCOUNTS
# ============================================================

discount_codes = {
    "STUDENT10": 0.10,
    "SENIOR20": 0.20,
    "FEST50": 0.50
}

# ============================================================
# 5. BOOKINGS & REPORTS
# ============================================================

bookings_df = pd.DataFrame(columns=['User', 'ShowtimeID', 'Movie', 'SeatType', 'Price'])

def show_available_movies():
    print("\n--- Available Movies ---")
    merged = pd.merge(showtimes_df, movies_df, on='MovieID')
    for _, row in merged.iterrows():
        print(f"Showtime ID: {row['ShowtimeID']} | {row['Title']} ({row['Genre']})")
        print(f"  Time: {row['Time']} in {row['CinemaHall']} | Duration: {row['Duration_min']} min")
        print(f"  Prices: Std ${row['Price_Standard']}, Prem ${row['Price_Premium']}, VIP ${row['Price_VIP']}, Balc ${row['Price_Balcony']}")
        print("-" * 30)

def get_seat_type(status):
    mapping = {1: "Standard", 3: "Premium", 5: "VIP", 7: "Balcony"}
    return mapping.get(status, "Unknown")

def get_price(movie_info, seat_type):
    return movie_info[f"Price_{seat_type}"]

def book_tickets_flow():
    global bookings_df
    if not current_user:
        print("⚠️ Please login before booking.")
        return

    show_available_movies()
    try:
        showtime_id = int(input("Enter Showtime ID: "))
        if showtime_id not in cinema_layouts:
            print("Invalid Showtime ID.")
            return

        layout = cinema_layouts[showtime_id]
        display_seats(layout)

        movie_info = pd.merge(
            showtimes_df[showtimes_df['ShowtimeID']==showtime_id],
            movies_df, on='MovieID'
        ).iloc[0]

        row = int(input("Enter row: "))
        col = int(input("Enter col: "))
        success, seat_status = book_seat(layout, row, col)
        if not success:
            print("❌ Seat not available.")
            return

        seat_type = get_seat_type(seat_status+1)
        price = get_price(movie_info, seat_type)

        code = input("Enter discount code (or press Enter): ").strip().upper()
        if code in discount_codes:
            discount = discount_codes[code]
            price = price * (1 - discount)
            print(f"✅ Discount applied: {int(discount*100)}%")

        print(f"🎟️ {seat_type} booked. Total = ${price:.2f}")

        bookings_df = pd.concat([bookings_df, pd.DataFrame([{
            'User': current_user,
            'ShowtimeID': showtime_id,
            'Movie': movie_info['Title'],
            'SeatType': seat_type,
            'Price': price
        }])], ignore_index=True)

    except ValueError:
        print("Invalid input.")

def cancel_tickets_flow():
    if not current_user:
        print("⚠️ Please login before canceling.")
        return
    showtime_id = int(input("Enter Showtime ID: "))
    if showtime_id not in cinema_layouts:
        print("Invalid Showtime ID.")
        return
    layout = cinema_layouts[showtime_id]
    display_seats(layout)
    row = int(input("Enter row: "))
    col = int(input("Enter col: "))
    if cancel_booking(layout, row, col):
        print("✅ Booking cancelled.")
    else:
        print("❌ No booking found.")

def revenue_report():
    if bookings_df.empty:
        print("No bookings yet.")
        return
    report = bookings_df.groupby("Movie")["Price"].sum()
    print("\n--- Revenue Report ---")
    print(report)

# ============================================================
# 6. MAIN MENU
# ============================================================

def run_app():
    while True:
        print("\n--- Main Menu ---")
        print("1. Register")
        print("2. Login")
        print("3. View Movies & Showtimes")
        print("4. Book Tickets")
        print("5. Cancel Booking")
        print("6. Revenue Report")
        print("7. Exit")

        choice = input("Enter choice: ")
        if choice == '1':
            register()
        elif choice == '2':
            login()
        elif choice == '3':
            show_available_movies()
        elif choice == '4':
            book_tickets_flow()
        elif choice == '5':
            cancel_tickets_flow()
        elif choice == '6':
            revenue_report()
        elif choice == '7':
            print("👋 Goodbye!")
            break
        else:
            print("❌ Invalid choice.")

if __name__ == "__main__":
    run_app()