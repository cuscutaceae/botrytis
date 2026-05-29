use std::env;

fn main() {
    let args: Vec<String> = env::args().collect();
    let spaces: Vec<u64> = args[1]
        .split(",")
        .map(|it| u64::from_str_radix(it, 16).unwrap())
        .collect();
    let splits = split_into_segments(&spaces);
    for it in splits {
        println!(
            "{:?}",
            it.1.iter()
                .map(|it| format!("{:x} ", it))
                .collect::<String>()
        );
    }
}

fn split_into_segments(sorted_vec: &[u64]) -> Vec<(usize, &[u64])> {
    if sorted_vec.is_empty() {
        return Vec::new();
    }
    let mut result = Vec::new();
    let mut start_idx = 0;
    for i in 1..sorted_vec.len() {
        if sorted_vec[i] != sorted_vec[i - 1] + 1 {
            result.push((start_idx, &sorted_vec[start_idx..i]));
            start_idx = i;
        }
    }
    result.push((start_idx, &sorted_vec[start_idx..]));
    result
}
