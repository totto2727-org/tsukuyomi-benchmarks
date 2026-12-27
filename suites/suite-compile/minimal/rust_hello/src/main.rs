fn main() {
    println!("hello");
}

#[cfg(test)]
mod tests {
    #[test]
    fn basic() {
        assert_eq!(1 + 1, 2);
    }
}
