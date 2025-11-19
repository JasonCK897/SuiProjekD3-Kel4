module library::library_lending {

    use sui::tx_context::{TxContext, sender};
    use sui::object::{UID, new};
    use sui::transfer;
    use sui::clock::{Clock, timestamp_ms};
    use sui::coin::{Coin, split};
    use sui::sui::SUI;
    use std::string::String;
    use sui::event;

    /// OBJECT — Catatan peminjaman
    public struct BorrowRecord has key {
        id: UID,
        book_id: u64,
        title: String,
        borrower: address,
        borrow_time: u64,
        due_time: u64,
    }

    /// EVENT — Untuk frontend
    public struct BorrowEvent has copy, drop {
        book_id: u64,
        title: String,
        borrower: address,
        borrow_time: u64,
        due_time: u64,
    }

    /// USER — Pinjam buku
    public entry fun borrow_book(
        book_id: u64,
        title: String,
        duration_ms: u64,
        clock: &Clock,
        ctx: &mut TxContext,
    ) {
        let now = timestamp_ms(clock);
        let due = now + duration_ms;

        let record = BorrowRecord {
            id: new(ctx),
            book_id,
            title,
            borrower: sender(ctx),
            borrow_time: now,
            due_time: due,
        };

        // BorrowRecord menjadi owned object user
        transfer::transfer(record, sender(ctx));

        // Emit event untuk frontend
        let event_data = BorrowEvent {
            book_id,
            title,
            borrower: sender(ctx),
            borrow_time: now,
            due_time: due,
        };
        event::emit(event_data);
    }

    /// USER — Kembalikan buku (reward jika tepat waktu)
    public entry fun return_book(
        record: &mut BorrowRecord,
        mut user_coin: Coin<SUI>,
        clock: &Clock,
        ctx: &mut TxContext,
    ) {
        assert!(record.borrower == sender(ctx), 101);

        let now = timestamp_ms(clock);

        if (now <= record.due_time) {
            // REWARD 0.005 SUI
            let reward = split(&mut user_coin, 5_000_000, ctx);
            transfer::public_transfer(reward, sender(ctx));
        };

        // Kembalikan sisa coin
        transfer::public_transfer(user_coin, sender(ctx));

        // Reset BorrowRecord agar tidak bisa digunakan lagi
        record.borrow_time = 0;
        record.due_time = 0;
    }
}
