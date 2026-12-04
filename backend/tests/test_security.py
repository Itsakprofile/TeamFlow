from utils.security import (
    hash_password,
    verify_password,
    create_access_token,
    verify_access_token
)


def test_password_hashing():
    password = "Test@12345"

    hashed = hash_password(password)

    assert hashed != password
    assert verify_password(password, hashed)


def test_wrong_password():
    password = "Test@12345"
    hashed = hash_password(password)

    assert not verify_password("WrongPassword", hashed)


def test_jwt_token_creation():
    data = {"sub": "1"}

    token = create_access_token(data)
    payload = verify_access_token(token)

    assert token is not None
    assert payload["sub"] == "1"


def test_invalid_token():
    payload = verify_access_token("invalid.token.value")

    assert payload is None