package kr.albumlab

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

// [1] 음반명
const val ALBUM_TITLE = "우리의 오후"

// [2] 처음 보일 금액과 등록을 허용할 조건
const val MIN_PRICE = 1000
const val SAMPLE_PRICE = 1000

fun checkPrice(price: Int): Boolean {
    return price > MIN_PRICE
}

// [3] 화면에 보이는 문구와 글자 크기
const val PRICE_HINT = "1,000원 이상 입력"
const val SUCCESS_MESSAGE = "등록할 수 있어요"

@Composable
fun AlbumScreen() {
    var input by rememberSaveable { mutableStateOf(SAMPLE_PRICE.toString()) }
    var result by rememberSaveable { mutableStateOf("") }

    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Text(text = ALBUM_TITLE, fontSize = 30.sp)

        OutlinedTextField(
            value = input,
            onValueChange = { newInput ->
                input = newInput
                result = ""
            },
            label = { Text("판매 가격(원)") },
            supportingText = { Text(PRICE_HINT) },
            singleLine = true,
            modifier = Modifier.fillMaxWidth()
        )

        // [4] 등록을 누르면 현재 값을 검사하고 결과를 표시한다.
        Button(
            onClick = { result = registrationMessage(input) },
            modifier = Modifier.fillMaxWidth().heightIn(min = 52.dp)
        ) {
            Text("등록", fontSize = 18.sp)
        }

        Text(text = result, fontSize = 18.sp)
    }
}

// 제공 코드. 앞뒤 공백을 지우고 숫자로 바꾼 뒤 [2]의 규칙을 적용한다.
fun registrationMessage(input: String): String {
    val raw = input.trim()
    if (raw.isEmpty()) return "가격을 입력하세요"
    if (raw.any { it !in '0'..'9' }) return "숫자를 확인하세요"
    val price = raw.toIntOrNull() ?: return "숫자를 확인하세요"

    return if (checkPrice(price)) {
        SUCCESS_MESSAGE
    } else {
        "가격 조건을 확인하세요"
    }
}
